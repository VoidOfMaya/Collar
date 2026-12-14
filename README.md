# Collar
<b>About:-</b>
Collar is an app for independents and self employeed indviduals working with project based/ freelance/gig based environments.
 
Collars goal is to simplify the administrative side of independent work by making documentation, tracking, and organization easier and more accessible.

Instead of spending hours at the end of each month sorting through scattered notes, disorganized logs, and forgotten work details, Collar aims to make documentation a continuous and effortless part of the working day.


## App functionalities/ actions user can preform:-

-   user can choose app language
-   user can log in with gmail/android/apple Oauth OR Local account
-   Enable account recovery
-   user can have multiple sessions on different devices per account
-   user has to verify email to activate account 
-   draft terms of usage and service
-   user can log and document work/gig/project/ on a per project basis
-   user can view thier data on a dashboard based on a weekly/monthely/annuall/ all times basis
-   user can view/download/share pdf file format with others via whatsapp and other apps
-   user can collect and agregate work data based on set dates
-   user prompted to set reminder to close out work/ project
-   user can set and view work locations per project
-   user can designate other users as workers that day

## Core business data model
![Relational data model visualization](./docs/Untitled%20Diagram.drawio.png)

```json 
    User: 
        { 
            id,
            firstName,
            lastName,
            email,
            varified,
            googleId,
            appleId,
            password,
            createdAt,
        },
    client:{
            id,
            user_id,
            projects[],
            budget,
        }
    Company:{
            id,
            owner,
            description.
            created_at,
            employees[]
            managers[]
            clients[]
            projects[]
            earnings,
            spending,
        }
    team_role:{
            id,
            name,
            discription
        },
    team_member:{
            id,
            team_id,
            user_id,
            role_id,
            joined_at,
        },
    Team:{
            id,
            name,
            manager_id,
            created_at,
        },
    Location:{
            id,
            address_name,
            longitude,
            latitude,
            created_at,
        },
    work_type:{
            id,
            name,
            discreption,
            workstat[],
        },
    workStat:{
            id,
            name,
            worktype_id
        },
    projectStatus: ['ACTIVE','ARCHIVED']
    project:{
            id,
            name => if no name givin assign (start date + workType.name )as default name,
            project_type,
            projectStatus
            Locations[],
            teams[],
            Entries[],
            reminders[],

        },
    Work_entery:{
            id
            location
            project_id
            user_id
            title,
            discription,
            start_time
            end_time,
            duration,
            reminders[],
            meta:{},

        },

    Reminders:{
        id,
        projectId, //takes an enum of ReminderOwner can 
        entryId,
        authorId,
        created_At,
        active,
        due_date
    },
```
<b>Defining entity relations:-</b>

    * user can be part of many teams as a team_member, a team member can not contain more then one user.
    * a team member can have many roles and each role can apply to many team members.
    * a team can have many team members but a team member can not be  part of other teams.
    * a team can work on many projects and a project can have many teams working on it.
    * a project can have one work_type but many projects can subscribe to the samme work type.
    * a project can contain many locations and a location can have multiple projects at the same time.
    * a project can have many work entries but each work entry can only adress one project.
    * a project can have many reminders but a reminder can only subscribe to one project.
    * a work entry can have many reminders but a reminder can subscribe to one work entry.

<b>unsolved relational questions:-</b>

    * who creates the reminder and who does the reminder sends a notification to?
    * if a project can have many teams does it make sense for it to have only one work type?
    * if more then one team works on the same project under the same worktype then effectively are they one team?

## core MVP features:-
1.  secure login with (local/google) stratgies
2.  workEntry logs containing
```json
    workEntry{
        dateStarted,
        dateEnded,
        location,
        workerCount,
        Notes,
        WorkType,
        workEntryMetrics{...},
    }
```
3.  end of day reminder/notification if entry is not closed out, auto close on end of day
4.  organizing data into a viewable/downloadable pdf file
5. project ownership transfer between teams

## authorization
-   guests
    -register
    -log in with google
-   registered users
    - edit user settings
-   verified users
    - become business owner
    - claim/create employee record 
-   employee that is a users
-   manager users
    -   project crud
    -   team crud
    -   entry crud
-   business owner user
    -   company crud
    -   employee/manager crud