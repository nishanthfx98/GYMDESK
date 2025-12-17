# MongoDB Migration Commands for Separate Admin/Trainer/Member Models

## Overview
These commands will help you migrate existing data to work with the new separate model structure where Admin, Trainer, and Member are separate collections.

## Prerequisites
- Backup your database first!
- Run these commands in MongoDB shell or MongoDB Compass

---

## Step 1: Backup Your Database (IMPORTANT!)

```bash
# In terminal/command prompt
mongodump --db gym-management --out ./backup
```

---

## Step 2: Connect to MongoDB

```bash
# For local MongoDB
mongosh

# Or if using specific database
mongosh mongodb://localhost:27017/gym-management
```

---

## Step 3: Create Admin Collection from Existing Users

```javascript
// Switch to your database
use gym-management

// Find all users with admin role and create admin profiles
db.users.find({ role: 'admin' }).forEach(function(user) {
  // Check if admin profile already exists
  var existingAdmin = db.admins.findOne({ user: user._id });
  
  if (!existingAdmin) {
    db.admins.insertOne({
      user: user._id,
      name: user.email.split('@')[0], // Default name from email
      age: 30, // Default age - UPDATE THIS MANUALLY
      gender: 'Male', // Default gender - UPDATE THIS MANUALLY
      contact: {
        phone: '0000000000', // Default phone - UPDATE THIS MANUALLY
        email: user.email,
        address: ''
      },
      permissions: ['all'],
      isActive: true,
      joiningDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    });
    print('Created admin profile for: ' + user.email);
  }
});
```

---

## Step 4: Verify Existing Trainers Have User References

```javascript
// Check if trainers have user references
db.trainers.find({ user: { $exists: false } }).forEach(function(trainer) {
  print('Trainer without user reference: ' + trainer._id);
  print('Email: ' + trainer.contact.email);
  
  // Find matching user by email
  var user = db.users.findOne({ email: trainer.contact.email });
  
  if (user) {
    db.trainers.updateOne(
      { _id: trainer._id },
      { $set: { user: user._id } }
    );
    print('Linked trainer to user: ' + user.email);
  } else {
    print('WARNING: No user found for trainer email: ' + trainer.contact.email);
  }
});
```

---

## Step 5: Verify Existing Members Have User References

```javascript
// Check if members have user references
db.members.find({ user: { $exists: false } }).forEach(function(member) {
  print('Member without user reference: ' + member._id);
  print('Email: ' + member.contact.email);
  
  // Find matching user by email
  var user = db.users.findOne({ email: member.contact.email });
  
  if (user) {
    db.members.updateOne(
      { _id: member._id },
      { $set: { user: user._id } }
    );
    print('Linked member to user: ' + user.email);
  } else {
    print('WARNING: No user found for member email: ' + member.contact.email);
  }
});
```

---

## Step 6: Verify the Migration

```javascript
// Count documents in each collection
print('Users: ' + db.users.countDocuments());
print('Admins: ' + db.admins.countDocuments());
print('Trainers: ' + db.trainers.countDocuments());
print('Members: ' + db.members.countDocuments());

// Check for users without profiles
print('\n--- Users without profiles ---');
db.users.find().forEach(function(user) {
  var hasProfile = false;
  
  if (user.role === 'admin') {
    hasProfile = db.admins.findOne({ user: user._id }) !== null;
  } else if (user.role === 'trainer') {
    hasProfile = db.trainers.findOne({ user: user._id }) !== null;
  } else if (user.role === 'member') {
    hasProfile = db.members.findOne({ user: user._id }) !== null;
  }
  
  if (!hasProfile) {
    print('User without profile: ' + user.email + ' (role: ' + user.role + ')');
  }
});
```

---

## Step 7: Clean Up (Optional - Only if starting fresh)

```javascript
// WARNING: This will delete all data! Only use for fresh start
db.users.deleteMany({});
db.admins.deleteMany({});
db.trainers.deleteMany({});
db.members.deleteMany({});
db.membershipplans.deleteMany({});
db.attendances.deleteMany({});
db.payments.deleteMany({});
db.classes.deleteMany({});
db.workoutplans.deleteMany({});

print('All collections cleared!');
```

---

## Step 8: Create Indexes for Better Performance

```javascript
// Create indexes on user references
db.admins.createIndex({ user: 1 }, { unique: true });
db.trainers.createIndex({ user: 1 }, { unique: true });
db.members.createIndex({ user: 1 }, { unique: true });

// Create index on member ID
db.members.createIndex({ memberId: 1 }, { unique: true });

// Create indexes for common queries
db.members.createIndex({ status: 1 });
db.members.createIndex({ membershipExpiryDate: 1 });
db.trainers.createIndex({ specializations: 1 });
db.payments.createIndex({ member: 1 });
db.attendances.createIndex({ member: 1, date: -1 });

print('Indexes created successfully!');
```

---

## Quick Reference Commands

### View all collections
```javascript
show collections
```

### Count documents
```javascript
db.users.countDocuments()
db.admins.countDocuments()
db.trainers.countDocuments()
db.members.countDocuments()
```

### Find specific user
```javascript
db.users.findOne({ email: 'admin@gym.com' })
```

### Find admin profile by user ID
```javascript
var user = db.users.findOne({ email: 'admin@gym.com' })
db.admins.findOne({ user: user._id })
```

### Update admin details
```javascript
db.admins.updateOne(
  { 'contact.email': 'admin@gym.com' },
  { 
    $set: { 
      name: 'Admin User',
      age: 35,
      'contact.phone': '1234567890'
    } 
  }
)
```

---

## Troubleshooting

### If you get duplicate key errors:
```javascript
// Find duplicates
db.admins.aggregate([
  { $group: { _id: '$user', count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
])

// Remove duplicates (keeps the first one)
db.admins.aggregate([
  { $group: { _id: '$user', docs: { $push: '$$ROOT' } } },
  { $match: { 'docs.1': { $exists: true } } }
]).forEach(function(doc) {
  doc.docs.shift(); // Keep first document
  doc.docs.forEach(function(duplicate) {
    db.admins.deleteOne({ _id: duplicate._id });
  });
});
```

### If registration creates duplicate profiles:
```javascript
// Check for users with multiple profiles
db.users.find().forEach(function(user) {
  var adminCount = db.admins.countDocuments({ user: user._id });
  var trainerCount = db.trainers.countDocuments({ user: user._id });
  var memberCount = db.members.countDocuments({ user: user._id });
  var total = adminCount + trainerCount + memberCount;
  
  if (total > 1) {
    print('User has multiple profiles: ' + user.email);
    print('Admin: ' + adminCount + ', Trainer: ' + trainerCount + ', Member: ' + memberCount);
  }
});
```

---

## Notes

1. **Always backup before running migration commands**
2. The admin creation script uses default values - update them manually
3. After migration, test user registration to ensure profiles are created correctly
4. If you have existing data, run Steps 1-6
5. If starting fresh, you can skip to Step 7 and use the application's registration
