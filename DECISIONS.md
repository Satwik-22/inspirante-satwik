# Technical Decisions

## Why this stack?

**MongoDB** — I chose MongoDB instead of MySQL because the data fits naturally into documents. An event can store all its details in one place without needing complex joins. The flexible schema also made development faster since I didn’t have to spend time designing rigid table structures. For a project of this size, a relational database would have added unnecessary overhead. Also this was my first time trying MongoDB so i learnt something new.

**Express.js** — Express felt like the simplest and most practical choice for building the backend API. It’s lightweight, easy to understand, in future i would like to try using django.

**Plain HTML/CSS/JS** — I was more comfortable using this since i already used this in 4 different projects and learnt it in class, i knew basic react but since this project contained backened connections my knowledge was insufficient, in future i would like to try using react.

**JWT over sessions** — I used JWT because it keeps the backend stateless — there’s no need to store session data on the server. That makes the system simpler and easier to scale. The token is stored in `localStorage` and sent with every request through the `Authorization` header.

---

## A decision not specified in the brief

**Compound unique index on registrations** (`{ student, event }`)

The requirement was to prevent duplicate registrations, but it didn’t specify how to enforce it. I handled this in two layers.

First, I added a check in the application logic to see if a registration already exists before creating a new one. But I also added a database-level unique constraint to make it fully reliable.

This is important because application checks alone can fail in rare cases where two requests happen at the same time. Even if that happens, MongoDB will still block duplicates using error code `11000`, which I handle properly in the code.

**Role-based access control design**

I implemented a simple role-based access system with two roles: `admin` and `student`.

Instead of creating separate applications, I handled both roles within the same frontend using conditional rendering. The backend enforces the actual security rules, while the frontend only adjusts what the user can see.

This separation is important because frontend restrictions alone can be bypassed. The backend always acts as the final authority for access control decisions.

---

## One thing I'd improve with more time

**Real-time capacity updates** — Right now, event capacity updates only when the page is refreshed. That means two users could potentially see the same “last spot” at the same time. With more time, I’d add real-time updates.

**Some things to learn** — I would like to completely write my code in `MERN` and deploy my code. I do want to containerize my backend in Docker and test my API's using Postman. 