import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Order "mo:core/Order";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type TaskStatus = {
    #available;
    #claimed;
    #completed;
    #approved;
    #rejected;
  };

  public type Task = {
    id : Nat;
    title : Text;
    description : Text;
    category : Text;
    pointValue : Nat;
    status : TaskStatus;
    claimedBy : ?Principal;
    submittedAt : ?Time.Time;
    createdAt : Time.Time;
  };

  module Task {
    public func compareByStatus(task1 : Task, task2 : Task) : Order.Order {
      let taskStatusOrder = func(status : TaskStatus) : Nat {
        switch (status) {
          case (#available) { 0 };
          case (#claimed) { 1 };
          case (#completed) { 2 };
          case (#approved) { 3 };
          case (#rejected) { 4 };
        };
      };
      Nat.compare(taskStatusOrder(task1.status), taskStatusOrder(task2.status));
    };
  };

  public type UserProfile = {
    principal : Principal;
    totalPoints : Nat;
    completedTaskIds : [Nat];
    claimedTaskIds : [Nat];
  };

  module UserProfile {
    public func compareByCompletedCount(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      Nat.compare(profile2.completedTaskIds.size(), profile1.completedTaskIds.size());
    };
  };

  // State
  let tasks = Map.empty<Nat, Task>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextTaskId = 1;
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Initialize seed data
  public shared ({ caller }) func initializeWithSeedData() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can initialize seed data");
    };

    let seedTasks = [
      ("Design Website Logo", "Create a unique logo for our website.", "Design", 100),
      ("Write Blog Post", "Write a 500-word blog post on technology trends.", "Writing", 150),
      ("Fix Bug #123", "Resolve the critical bug in the user login flow.", "Development", 200),
      ("Research Market Trends", "Analyze current market trends in fintech.", "Research", 250),
      ("Mobile App UI", "Design a user-friendly UI for our mobile app.", "Design", 150),
      ("Write Code Documentation", "Document the API endpoints and usage.", "Writing", 100),
      ("Implement Feature XYZ", "Develop the new feature XYZ in our app.", "Development", 300),
      ("Conduct User Interviews", "Interview 5 users to gather feedback.", "Research", 200),
    ];

    for ((title, description, category, points) in seedTasks.values()) {
      let task : Task = {
        id = nextTaskId;
        title;
        description;
        category;
        pointValue = points;
        status = #available;
        claimedBy = null;
        submittedAt = null;
        createdAt = Time.now();
      };
      tasks.add(nextTaskId, task);
      nextTaskId += 1;
    };
  };

  // Task Management
  public shared ({ caller }) func createTask(title : Text, description : Text, category : Text, pointValue : Nat) : async Task {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create tasks");
    };

    let task : Task = {
      id = nextTaskId;
      title;
      description;
      category;
      pointValue;
      status = #available;
      claimedBy = null;
      submittedAt = null;
      createdAt = Time.now();
    };
    tasks.add(nextTaskId, task);
    nextTaskId += 1;
    task;
  };

  public shared ({ caller }) func updateTask(id : Nat, title : Text, description : Text, category : Text, pointValue : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update tasks");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        let updatedTask = {
          task with
          title;
          description;
          category;
          pointValue;
        };
        tasks.add(id, updatedTask);
      };
    };
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete tasks");
    };

    if (not tasks.containsKey(id)) {
      Runtime.trap("Task not found");
    };
    tasks.remove(id);
  };

  // Task Queries
  public query ({ caller }) func getTasks() : async [Task] {
    tasks.values().toArray();
  };

  public query ({ caller }) func getAvailableTasks() : async [Task] {
    tasks.values().toArray().filter(
      func(task) {
        task.status == #available;
      }
    );
  };

  public query ({ caller }) func getTask(id : Nat) : async ?Task {
    tasks.get(id);
  };

  // Task Workflow
  public shared ({ caller }) func claimTask(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can claim tasks");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        if (task.status != #available) {
          Runtime.trap("Task is not available to claim");
        };
        let updatedTask = {
          task with
          status = #claimed;
          claimedBy = ?caller;
        };
        tasks.add(id, updatedTask);
        updateUserProfileOnClaim(caller, id);
      };
    };
  };

  public shared ({ caller }) func unclaimTask(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unclaim tasks");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        switch (task.claimedBy) {
          case (null) { Runtime.trap("Task is not claimed") };
          case (?owner) {
            if (owner != caller) {
              Runtime.trap("You did not claim this task");
            };
            let updatedTask = {
              task with
              status = #available;
              claimedBy = null;
            };
            tasks.add(id, updatedTask);
            updateUserProfileOnUnclaim(caller, id);
          };
        };
      };
    };
  };

  public shared ({ caller }) func submitCompletion(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit completions");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        switch (task.claimedBy) {
          case (null) { Runtime.trap("Task is not claimed") };
          case (?owner) {
            if (owner != caller) {
              Runtime.trap("You did not claim this task");
            };
            let updatedTask = {
              task with
              status = #completed;
              submittedAt = ?Time.now();
            };
            tasks.add(id, updatedTask);
          };
        };
      };
    };
  };

  public shared ({ caller }) func approveCompletion(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve completions");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        if (task.status != #completed) {
          Runtime.trap("Task is not pending approval");
        };
        switch (task.claimedBy) {
          case (null) { Runtime.trap("Task has no claimant") };
          case (?claimant) {
            let updatedTask = {
              task with
              status = #approved;
            };
            tasks.add(id, updatedTask);
            updateUserProfileOnCompletion(claimant, id, task.pointValue);
          };
        };
      };
    };
  };

  public shared ({ caller }) func rejectCompletion(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject completions");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        if (task.status != #completed) {
          Runtime.trap("Task is not pending approval");
        };
        let updatedTask = {
          task with
          status = #available;
          claimedBy = null;
          submittedAt = null;
        };
        tasks.add(id, updatedTask);
      };
    };
  };

  // User Profile Management
  public query ({ caller }) func getUserProfile(principal : Principal) : async UserProfile {
    if (caller != principal and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };

    switch (userProfiles.get(principal)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getMyProfile() : async UserProfile {
    switch (userProfiles.get(caller)) {
      case (null) {
        {
          principal = caller;
          totalPoints = 0;
          completedTaskIds = [];
          claimedTaskIds = [];
        };
      };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getLeaderboard() : async [{ principal : Principal; totalPoints : Nat; completedCount : Nat }] {
    let entries = List.empty<(Principal, { principal : Principal; totalPoints : Nat; completedCount : Nat })>();

    for ((principal, profile) in userProfiles.entries()) {
      let entry = {
        principal;
        totalPoints = profile.totalPoints;
        completedCount = profile.completedTaskIds.size();
      };
      entries.add((principal, entry));
    };

    let sortedEntries = entries.toArray().sort(
      func(a, b) {
        Nat.compare(b.1.totalPoints, a.1.totalPoints);
      }
    );

    sortedEntries.values().toArray().map(
      func((_, entry)) { entry }
    ).sliceToArray(0, Nat.min(10, sortedEntries.size()));
  };

  public query ({ caller }) func getPendingReviews() : async [Task] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view pending reviews");
    };

    let filtered = tasks.values().toArray().filter(
      func(task) {
        task.status == #completed;
      }
    );
    filtered.sort(Task.compareByStatus);
  };

  // Helper functions to update UserProfile
  func updateUserProfileOnClaim(principal : Principal, taskId : Nat) {
    let profile = switch (userProfiles.get(principal)) {
      case (null) {
        {
          principal;
          totalPoints = 0;
          completedTaskIds = [];
          claimedTaskIds = [];
        };
      };
      case (?existing) { existing };
    };

    let claimed = profile.claimedTaskIds.concat([taskId]);
    let updatedProfile = {
      profile with
      claimedTaskIds = claimed;
    };
    userProfiles.add(principal, updatedProfile);
  };

  func updateUserProfileOnUnclaim(principal : Principal, taskId : Nat) {
    switch (userProfiles.get(principal)) {
      case (null) {};
      case (?profile) {
        let claimed = profile.claimedTaskIds.filter(func(id) { id != taskId });
        let updatedProfile = {
          profile with
          claimedTaskIds = claimed;
        };
        userProfiles.add(principal, updatedProfile);
      };
    };
  };

  func updateUserProfileOnCompletion(principal : Principal, taskId : Nat, points : Nat) {
    let profile = switch (userProfiles.get(principal)) {
      case (null) {
        {
          principal;
          totalPoints = 0;
          completedTaskIds = [];
          claimedTaskIds = [];
        };
      };
      case (?existing) { existing };
    };

    let completed = profile.completedTaskIds.concat([taskId]);
    let claimed = profile.claimedTaskIds.filter(func(id) { id != taskId });

    let updatedProfile = {
      profile with
      totalPoints = profile.totalPoints + points;
      completedTaskIds = completed;
      claimedTaskIds = claimed;
    };
    userProfiles.add(principal, updatedProfile);
  };
};
