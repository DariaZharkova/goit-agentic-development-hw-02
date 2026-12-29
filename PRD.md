# mediateka-api: product requirements

## Product

mediateka-api is a REST API for keeping a personal list of books, movies, series and games. There is no frontend; clients call the API over HTTP.

**Users.** Each user is one person who keeps their own private list. Users never see each other's items.

## Features

- **Account:** register with email and password, log in, see the current user, log out. A session cookie keeps the user logged in.
- **Media items:** create, read, update and delete items in your own list.
- **List:** your items, newest first, with an optional filter by status and page-based pagination.

An item has a title, a type (book, movie, series, game), a status (planned, in progress, completed), an optional rating and a completion date.

## Business rules

Confirmed by the product owner:

1. Each user sees, changes and deletes only their own items.
2. A rating is an integer from 1 to 5.
3. A rating is allowed only for completed items.

Taken from the current code (behavior to keep until the product owner decides otherwise):

4. A new item is `planned` unless a status is given.
5. When an item becomes completed, the server sets the completion date to that moment.
6. An item that stays completed keeps its completion date and its rating unless a new rating is sent.
7. When an item leaves completed, its rating and completion date are cleared.
8. A title is 1 to 100 characters after trimming spaces.
9. An update must change at least one field. Unknown fields are rejected.
10. Another user's item answers "not found", the same as a missing item.
11. An email belongs to one account only and is compared in lower case.
12. A password has at least 8 characters.
13. A session lasts 7 days.
14. Login gives the same answer for an unknown email and a wrong password.
15. A list page holds 1 to 100 items; the default is 20.

## Open questions

The product owner has not decided these. Keep the current behavior and ask before you change it.

- Is a rating required for a completed item? Now it is optional.
- Can a user remove a rating from a completed item? Now they cannot; they can only change it.
- Can a user set the completion date (for example, "finished last year")? Now only the server sets it.
- Are duplicate titles allowed in one list, within one type or across types? Now they are allowed.
- Should the list filter by type, search by title, or sort in other ways? Now it filters by status only.
- Should a password have a maximum length? Now it has none.
- Should login attempts be rate-limited? Now they are not.
