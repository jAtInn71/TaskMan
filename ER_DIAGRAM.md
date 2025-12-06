# TaskMan Database - Entity Relationship (ER) Diagram

## Visual ER Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TASKMAN DATABASE SCHEMA                              │
└─────────────────────────────────────────────────────────────────────────────┘


╔═══════════════════════╗
║       USERS           ║
╠═══════════════════════╣
║ _id (PK)              ║ ← Primary Key (unique identifier)
║ name                  ║
║ email (unique)        ║
║ passwordHash          ║
║ role                  ║ (admin/manager/developer)
║ avatarUrl             ║
║ createdAt             ║
║ updatedAt             ║
╚═══════════════════════╝
         │
         │ creates (1:N)
         ↓
╔═══════════════════════╗
║      PROJECTS         ║
╠═══════════════════════╣
║ _id (PK)              ║
║ name                  ║
║ key (unique)          ║ (e.g., "PROJ-001")
║ description           ║
║ createdBy (FK)        ║ → References Users._id
║ members []            ║ Array of:
║  ├─ userId (FK)       ║   → References Users._id
║  └─ role              ║   (developer/manager/admin)
║ createdAt             ║
║ updatedAt             ║
╚═══════════════════════╝
         │
         │ contains (1:N)
         ↓
╔═══════════════════════╗
║        TASKS          ║
╠═══════════════════════╣
║ _id (PK)              ║
║ title                 ║
║ description           ║
║ project (FK)          ║ → References Projects._id
║ assignedTo (FK)       ║ → References Users._id
║ reporter (FK)         ║ → References Users._id
║ status                ║ (todo/inprogress/review/done)
║ priority              ║ (low/medium/high/critical)
║ labels []             ║ Array of strings
║ order                 ║ For drag-and-drop ordering
║ subtasks []           ║ Array of:
║  ├─ title             ║
║  └─ completed         ║
║ attachments []        ║ Array of:
║  ├─ filename          ║
║  ├─ url               ║
║  └─ uploadedAt        ║
║ dueDate               ║ Task deadline
║ completedAt           ║ When task was completed
║ estimatedHours        ║ Estimated time
║ actualHours           ║ Actual time spent
║ sharedWith []         ║ Array of User references (FK)
║ createdAt             ║
║ updatedAt             ║
╚═══════════════════════╝
         │
         │ has (1:N)
         ↓
╔═══════════════════════╗
║      COMMENTS         ║
╠═══════════════════════╣
║ _id (PK)              ║
║ task (FK)             ║ → References Tasks._id
║ author (FK)           ║ → References Users._id
║ text                  ║
║ createdAt             ║
║ updatedAt             ║
╚═══════════════════════╝


╔═══════════════════════╗
║     ACTIVITIES        ║ (Audit/History Log)
╠═══════════════════════╣
║ _id (PK)              ║
║ project (FK)          ║ → References Projects._id
║ task (FK)             ║ → References Tasks._id
║ user (FK)             ║ → References Users._id
║ action                ║ (created/updated/deleted/commented)
║ details               ║ Mixed - stores change details
║ createdAt             ║
╚═══════════════════════╝


═══════════════════════════════════════════════════════════════════════════
                            RELATIONSHIPS
═══════════════════════════════════════════════════════════════════════════

1. USER → PROJECT (One-to-Many)
   - One user can create many projects
   - createdBy field in Projects references Users._id

2. USER → PROJECT MEMBERS (Many-to-Many)
   - Users can be members of multiple projects
   - Projects can have multiple user members
   - Stored as array in Projects.members[]

3. PROJECT → TASK (One-to-Many)
   - One project can have many tasks
   - project field in Tasks references Projects._id

4. USER → TASK (One-to-Many as Reporter)
   - One user can create many tasks
   - reporter field in Tasks references Users._id

5. USER → TASK (One-to-Many as Assignee)
   - One user can be assigned to many tasks
   - assignedTo field in Tasks references Users._id

6. USER → TASK (Many-to-Many as Shared)
   - Tasks can be shared with multiple users
   - Users can have tasks shared with them
   - sharedWith[] array in Tasks references Users._id

7. TASK → COMMENT (One-to-Many)
   - One task can have many comments
   - task field in Comments references Tasks._id

8. USER → COMMENT (One-to-Many)
   - One user can write many comments
   - author field in Comments references Users._id

9. PROJECT → ACTIVITY (One-to-Many)
   - One project can have many activity logs
   - project field in Activities references Projects._id

10. TASK → ACTIVITY (One-to-Many)
    - One task can have many activity logs
    - task field in Activities references Tasks._id


═══════════════════════════════════════════════════════════════════════════
                        CARDINALITY NOTATION
═══════════════════════════════════════════════════════════════════════════

1:1   One-to-One       (Not used in this schema)
1:N   One-to-Many      (Used extensively)
N:M   Many-to-Many     (User ↔ Project members, User ↔ Shared Tasks)

PK    Primary Key      (_id field)
FK    Foreign Key      (References another collection's _id)


═══════════════════════════════════════════════════════════════════════════
                    DETAILED RELATIONSHIP DIAGRAM
═══════════════════════════════════════════════════════════════════════════

       USERS
         │
         │ 1:N (creates)
         ├────────────────────────────────┐
         │                                │
         ↓                                ↓
     PROJECTS                         ACTIVITIES
         │                                ↑
         │ 1:N (contains)                 │
         ↓                                │
       TASKS ───────────────────────────┘
         │                                
         │ 1:N (has)
         ↓
     COMMENTS


Additional Relationships:
- USERS → TASKS (as assignedTo) - 1:N
- USERS → TASKS (as reporter) - 1:N
- USERS → TASKS (as sharedWith) - N:M
- USERS → COMMENTS (as author) - 1:N
- USERS → PROJECTS (as members) - N:M


═══════════════════════════════════════════════════════════════════════════
                        DATA FLOW EXAMPLE
═══════════════════════════════════════════════════════════════════════════

SCENARIO: Manager creates a task and assigns it to a developer

1. USERS Collection
   ├─ Manager (role: manager, _id: 123)
   └─ Developer (role: developer, _id: 456)

2. PROJECTS Collection
   └─ Project (name: "Website", _id: abc, createdBy: 123)
       members: [
         { userId: 123, role: "manager" },
         { userId: 456, role: "developer" }
       ]

3. TASKS Collection
   └─ Task (
       title: "Design Homepage",
       project: abc,        ← Links to Project
       reporter: 123,       ← Links to Manager User
       assignedTo: 456,     ← Links to Developer User
       status: "todo",
       dueDate: "2025-12-15"
     )

4. ACTIVITIES Collection
   └─ Activity (
       project: abc,
       task: xyz,
       user: 123,
       action: "created",
       details: "Created task 'Design Homepage'"
     )

When developer adds a comment:

5. COMMENTS Collection
   └─ Comment (
       task: xyz,           ← Links to Task
       author: 456,         ← Links to Developer User
       text: "Starting work on this"
     )


═══════════════════════════════════════════════════════════════════════════
                          INDEXES (For Performance)
═══════════════════════════════════════════════════════════════════════════

USERS:
  - email (unique index) → Fast user lookup by email
  - _id (default) → Fast user lookup by ID

PROJECTS:
  - key (unique index) → Fast project lookup by key
  - createdBy → Fast lookup of user's projects
  - members.userId → Fast member lookup

TASKS:
  - project → Fast lookup of project's tasks
  - assignedTo → Fast lookup of user's assigned tasks
  - status → Fast filtering by status
  - dueDate → Fast deadline queries

COMMENTS:
  - task → Fast lookup of task's comments

ACTIVITIES:
  - project → Fast project activity lookup
  - createdAt → Fast chronological sorting
```

## Summary

### Collections: 5
1. **Users** - User accounts and authentication
2. **Projects** - Project management
3. **Tasks** - Task tracking
4. **Comments** - Task discussions
5. **Activities** - Audit trail

### Key Relationships:
- **Users create Projects** (1:N)
- **Projects contain Tasks** (1:N)
- **Users are assigned Tasks** (1:N)
- **Tasks have Comments** (1:N)
- **Users join Projects as members** (N:M)
- **Tasks are shared with Users** (N:M)

### Data Integrity:
- All IDs are validated
- Foreign keys reference valid documents
- Cascading deletes handled by application
- Validation enforced by Mongoose schemas
