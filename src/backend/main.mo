import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Types =========
  type ActivityType = { #reading; #writing; #memory; #attention };
  type DifficultyLevel = { #easy; #medium; #hard };
  type RewardStatus = { #pending; #approved; #paid };
  type RewardType = { #cashback; #withdrawal };
  type ActivityCompletion = {
    activityId : Nat;
    completionDate : Time.Time;
    pointsEarned : Nat;
  };

  public type StudentProfile = {
    id : Principal;
    name : Text;
    email : Text;
    course : Text;
    university : Text;
    points : Nat;
    balanceCents : Int;
    completedActivities : [ActivityCompletion];
  };

  type Activity = {
    id : Nat;
    activityType : ActivityType;
    title : Text;
    description : Text;
    rewardPoints : Nat;
    difficulty : DifficultyLevel;
    isActive : Bool;
  };

  type Achievement = {
    id : Nat;
    title : Text;
    description : Text;
    requiredPoints : Nat;
    icon : Text;
  };

  type Reward = {
    id : Nat;
    studentId : Principal;
    valueCents : Nat;
    rewardType : RewardType;
    status : RewardStatus;
    requestDate : Time.Time;
  };

  module StudentProfile {
    public func compare(studentProfile1 : StudentProfile, studentProfile2 : StudentProfile) : Order.Order {
      Int.compare(studentProfile2.points, studentProfile1.points);
    };
  };

  // State =========
  let studentProfiles = Map.empty<Principal, StudentProfile>();
  let activities = Map.empty<Nat, Activity>();
  let achievements = Map.empty<Nat, Achievement>();
  let rewards = Map.empty<Nat, Reward>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var activityIdCounter = 0;
  var rewardIdCounter = 0;
  var achievementIdCounter = 0;

  // STUDENT PROFILE =========
  public shared ({ caller }) func saveCallerUserProfile(profile : StudentProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let updatedProfile = {
      id = caller;
      name = profile.name;
      email = profile.email;
      course = profile.course;
      university = profile.university;
      points = profile.points;
      balanceCents = profile.balanceCents;
      completedActivities = profile.completedActivities;
    };
    studentProfiles.add(caller, updatedProfile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?StudentProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    studentProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?StudentProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    studentProfiles.get(user);
  };

  public query ({ caller }) func getAllStudents() : async [StudentProfile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    studentProfiles.values().toArray();
  };

  // ACTIVITIES =========
  public shared ({ caller }) func createActivity(
    activityType : ActivityType,
    title : Text,
    description : Text,
    rewardPoints : Nat,
    difficulty : DifficultyLevel,
    isActive : Bool,
  ) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    let activityId = activityIdCounter;
    activityIdCounter += 1;

    let newActivity = {
      id = activityId;
      activityType;
      title;
      description;
      rewardPoints;
      difficulty;
      isActive;
    };

    activities.add(activityId, newActivity);
    activityId;
  };

  public query (_) func getAllActivities() : async [Activity] {
    activities.values().toArray();
  };

  public query (_) func getActiveActivities() : async [Activity] {
    activities.values().toArray().filter(func(a) { a.isActive });
  };

  public query (_) func getActivityById(id : Nat) : async ?Activity {
    activities.get(id);
  };

  // ACTIVITY COMPLETION =========
  public shared ({ caller }) func completeActivity(activityId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete activities");
    };
    switch (activities.get(activityId)) {
      case (null) { Runtime.trap("No activity with id " # activityId.toText()) };
      case (?activity) {
        switch (studentProfiles.get(caller)) {
          case (null) { Runtime.trap("Student profile not found for caller " # caller.toText()) };
          case (?profile) {
            let newCompletion : ActivityCompletion = {
              activityId;
              completionDate = Time.now();
              pointsEarned = activity.rewardPoints;
            };
            let updatedCompletions = profile.completedActivities.concat([newCompletion]);
            let updatedProfile : StudentProfile = {
              id = profile.id;
              name = profile.name;
              email = profile.email;
              course = profile.course;
              university = profile.university;
              points = profile.points + activity.rewardPoints;
              balanceCents = profile.balanceCents;
              completedActivities = updatedCompletions;
            };
            studentProfiles.add(caller, updatedProfile);
          };
        };
      };
    };
  };

  // POINTS AND REWARDS =========
  public shared ({ caller }) func convertPointsToBalance(pointsToConvert : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can convert points");
    };
    switch (studentProfiles.get(caller)) {
      case (null) { Runtime.trap("Student profile not found for caller " # caller.toText()) };
      case (?profile) {
        if (pointsToConvert > profile.points) { Runtime.trap("Not enough points") };
        let cents = pointsToConvert / 100;
        let updatedProfile : StudentProfile = {
          id = profile.id;
          name = profile.name;
          email = profile.email;
          course = profile.course;
          university = profile.university;
          points = profile.points - pointsToConvert;
          balanceCents = profile.balanceCents + cents;
          completedActivities = profile.completedActivities;
        };
        studentProfiles.add(caller, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func requestReward(valueCents : Nat, rewardType : RewardType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can request rewards");
    };
    switch (studentProfiles.get(caller)) {
      case null { Runtime.trap("Student profile not found for caller " # caller.toText()) };
      case (?profile) {
        if ((valueCents > profile.balanceCents) or (valueCents == 0)) {
          Runtime.trap("Insufficient balance");
        };

        let rewardId = rewardIdCounter;
        rewardIdCounter += 1;

        let newReward : Reward = {
          id = rewardId;
          studentId = caller;
          valueCents;
          rewardType;
          status = #pending;
          requestDate = Time.now();
        };

        rewards.add(rewardId, newReward);

        let updatedProfile : StudentProfile = {
          id = profile.id;
          name = profile.name;
          email = profile.email;
          course = profile.course;
          university = profile.university;
          points = profile.points;
          balanceCents = profile.balanceCents - valueCents;
          completedActivities = profile.completedActivities;
        };
        studentProfiles.add(caller, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func approveReward(rewardId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (rewards.get(rewardId)) {
      case (null) { Runtime.trap("No reward with id " # rewardId.toText()) };
      case (?reward) {
        let updatedReward = {
          id = reward.id;
          studentId = reward.studentId;
          valueCents = reward.valueCents;
          rewardType = reward.rewardType;
          status = #approved;
          requestDate = reward.requestDate;
        };
        rewards.add(rewardId, updatedReward);
      };
    };
  };

  public query ({ caller }) func getStudentRewards() : async [Reward] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their rewards");
    };
    rewards.values().toArray().filter(func(r) { r.studentId == caller });
  };

  // ACHIEVEMENTS =========
  public shared ({ caller }) func createAchievement(
    title : Text,
    description : Text,
    requiredPoints : Nat,
    icon : Text,
  ) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let achievementId = achievementIdCounter;
    achievementIdCounter += 1;

    let newAchievement : Achievement = {
      id = achievementId;
      title;
      description;
      requiredPoints;
      icon;
    };

    achievements.add(achievementId, newAchievement);
    achievementId;
  };

  public query (_) func getAllAchievements() : async [Achievement] {
    achievements.values().toArray();
  };

  public query ({ caller }) func getUnlockedAchievements() : async [Achievement] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their achievements");
    };
    switch (studentProfiles.get(caller)) {
      case (null) { Runtime.trap("Student profile not found for caller " # caller.toText()) };
      case (?profile) {
        achievements.values().toArray().filter(func(a) { profile.points >= a.requiredPoints });
      };
    };
  };

  // RANKING =========
  public query (_) func getRanking() : async [StudentProfile] {
    studentProfiles.values().toArray().sort();
  };
};
