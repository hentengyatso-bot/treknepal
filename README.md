# TrekNepal

TrekNepal is a Django website that lists Nepal trekking routes, lets hikers rate and review them, and runs a travel blog. It has a REST API (Django REST Framework with JWT login) and a Bootstrap frontend that loads its data from the API with `fetch()`.

This is a learning project, built to practise Django models, REST APIs, authentication, a JavaScript frontend and production-ready settings.

## Features

- **Trek guide:** browse treks with search, region and difficulty filters, sorting and pagination
- **Reviews:** logged-in users can rate a trek from 1 to 5 and write a comment (one review per user per trek); trek pages show the average rating
- **Blog:** published posts with categories, tags, search, a related trek link, and comments
- **Comment moderation:** new comments stay hidden until staff approve them in the admin
- **Accounts:** sign up, log in and log out with JWT; users can edit or delete only their own reviews and comments
- **Admin:** customised Django admin (Jazzmin theme) with image thumbnails, inline reviews and comments, and bulk publish and approve actions
- **Responsive design:** works on phones, tablets and desktops, with loading, empty and error states on every page
- **Production-ready settings:** environment variables, PostgreSQL support, WhiteNoise for static files, Cloudinary for uploaded images, HTTPS security settings, API rate limiting

## Screenshots

| | |
| --- | --- |
| **Home**<br>![Home](screenshots/home.png) | **Treks, with a filter applied**<br>![Treks list](screenshots/treks-filtered.png) |
| **Trek detail with reviews**<br>![Trek detail](screenshots/trek-detail.png) | **Blog**<br>![Blog](screenshots/blog.png) |
| **Post detail with comments**<br>![Post detail](screenshots/post-detail.png) | **Login**<br>![Login](screenshots/login.png) |
| **Django admin**<br>![Admin](screenshots/admin.png) | **Mobile view**<br>![Mobile](screenshots/mobile.png) |

**REST API (browsable API at `/api/v1/treks/`)**

![DRF browsable API](screenshots/api-treks.png)

## Tech stack

- **Backend:** Python, Django 5, Django REST Framework, SimpleJWT, django-filter, django-cors-headers
- **Database:** SQLite for local work, PostgreSQL in production (via `dj-database-url`)
- **Static and media files:** WhiteNoise, Cloudinary (optional)
- **Server:** Gunicorn
- **Frontend:** Django templates, Bootstrap 5, Bootstrap Icons, vanilla JavaScript
- **Admin theme:** django-jazzmin
- **Tooling:** uv for dependencies, Django's test runner

## Project structure

```text
treknepal/
├── accounts/       sign-up endpoint
├── blogs/          Category, Post and Comment models, API and admin
├── treks/          Trek and Review models, API and admin
├── pages/          views and URLs for the frontend pages
├── config/         settings, root URLs, WSGI
├── templates/      base layout and one template per page
├── static/         css/ and js/ (one small JS file per page)
├── build.sh        build script for hosting (Render)
├── requirements.txt
└── .env.example    list of environment variables
```

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: top-rated treks and latest posts |
| `/treks/` | Trek list with search, filters, sorting, pagination |
| `/treks/<slug>/` | Trek detail: info, reviews, review form, related posts |
| `/blog/` | Blog list with category buttons, search, pagination |
| `/blog/<slug>/` | Post detail: text, approved comments, comment form |
| `/login/` | Log in |
| `/register/` | Create an account |
| `/admin/` | Django admin (staff only) |
| any unknown URL | Custom 404 page |

## Local setup

You need [uv](https://docs.astral.sh/uv/) and Python 3.12 or newer.

1. Clone the repository and open the folder:

   ```text
   git clone https://github.com/hentengyatso-bot/treknepal.git
   cd treknepal
   ```

2. Install the dependencies:

   ```text
   uv sync
   ```

3. Create your environment file. Copy `.env.example` to `.env` and fill in the values (see the next section). Generate a secret key with:

   ```text
   uv run python -c "from django.core.management.utils import get_random_secret_key as g; print(g())"
   ```

   Put the key inside single quotes in `.env`, because it can contain special characters.

4. Create the database and an admin user:

   ```text
   uv run python manage.py migrate
   uv run python manage.py createsuperuser
   ```

5. Start the server:

   ```text
   uv run python manage.py runserver
   ```

6. Open http://127.0.0.1:8000/ for the site and http://127.0.0.1:8000/admin/ for the admin.

7. Add some content in the admin: treks, categories and blog posts. Set a post's **Status** to **Published**, because drafts are hidden from visitors.

## Environment variables

Copy `.env.example` to `.env`. The `.env` file is ignored by Git and must never be committed.

| Variable | Purpose | Example |
| --- | --- | --- |
| `SECRET_KEY` | Django secret key (required) | a long random string |
| `DEBUG` | `True` for local work, `False` in production | `True` |
| `ALLOWED_HOSTS` | Comma-separated host names | `localhost,127.0.0.1` |
| `DATABASE_URL` | PostgreSQL connection URL. Leave it unset to use SQLite | `postgres://user:password@host:5432/dbname` |
| `CLOUDINARY_URL` | Cloudinary storage for uploaded images. Leave it unset to store images in the local `media/` folder | `cloudinary://key:secret@cloud-name` |
| `SECURE_SSL_REDIRECT` | Optional. Set to `False` only to try production mode locally without HTTPS | `False` |

## API

Base URL: `/api/v1/`. Lists are paginated with 9 items per page. To write data, log in to get a token and send it as `Authorization: Bearer <access token>`.

| Method | Endpoint | Who can use it |
| --- | --- | --- |
| POST | `/auth/register/` | Anyone. Creates a normal (non-staff) user. Limited to 20 requests per hour |
| POST | `/auth/token/` | Anyone. Returns `access` and `refresh` tokens |
| POST | `/auth/token/refresh/` | Anyone with a refresh token |
| GET | `/treks/` | Anyone. Filters: `region`, `difficulty`. Search: `search`. Sorting: `ordering` (`average_rating`, `duration_days`, `max_altitude_m`; prefix with `-` for descending) |
| POST | `/treks/` | Staff |
| GET | `/treks/<slug>/` | Anyone |
| PUT, PATCH, DELETE | `/treks/<slug>/` | Staff |
| GET | `/treks/<slug>/reviews/` | Anyone |
| POST | `/treks/<slug>/reviews/` | Logged-in users. One review per user per trek |
| GET | `/reviews/<id>/` | Anyone |
| PUT, PATCH, DELETE | `/reviews/<id>/` | The review's author |
| GET | `/posts/` | Anyone, published posts only. Filters: `category` (slug), `trek` (slug). Search: `search` |
| POST | `/posts/` | Staff |
| GET | `/posts/<slug>/` | Anyone. Drafts are visible to staff only |
| PUT, PATCH, DELETE | `/posts/<slug>/` | Staff |
| GET | `/posts/<slug>/comments/` | Anyone. Approved comments only (staff see all) |
| POST | `/posts/<slug>/comments/` | Logged-in users. New comments wait for staff approval |
| GET | `/comments/<id>/` | Anyone (approved comments, or your own) |
| PUT, PATCH, DELETE | `/comments/<id>/` | The comment's author |
| GET | `/categories/` | Anyone |
| POST, PUT, PATCH, DELETE | `/categories/`, `/categories/<slug>/` | Staff |

Rate limits: 100 requests per hour for anonymous visitors and 1000 per hour for logged-in users.

Example: log in, then create a review.

```text
POST /api/v1/auth/token/
{"username": "hiker", "password": "..."}

POST /api/v1/treks/poon-hill/reviews/
Authorization: Bearer <access token>
{"rating": 5, "comment": "Amazing views."}
```

## Tests

The tests cover filtering, permissions (anonymous, normal user, staff, owner), one review per user, average rating, published-only posts, comment approval, sign-up validation and the custom 404 page.

```text
uv run python manage.py test
```

## Production notes

- All secrets come from environment variables; nothing sensitive is stored in the code.
- `DEBUG=False`, `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` are set from the environment.
- The database comes from `DATABASE_URL` (PostgreSQL); SQLite is used only when it is not set.
- Static files are collected with `collectstatic` and served by WhiteNoise.
- Uploaded images go to Cloudinary when `CLOUDINARY_URL` is set, because many hosts wipe the local disk on every deploy.
- With `DEBUG=False` the project turns on HTTPS redirect, secure cookies, HSTS and the proxy SSL header.
- `python manage.py check --deploy` reports no issues.

### Optional: deploy on Render

1. Push the code to GitHub.
2. Create a PostgreSQL database on Render and copy its internal database URL.
3. Create a Web Service from the repository.
4. Build command: `./build.sh`
5. Start command: `gunicorn config.wsgi:application`
6. Add these environment variables: `SECRET_KEY`, `DATABASE_URL`, `DEBUG=False`, `ALLOWED_HOSTS=<your-app>.onrender.com`, `CLOUDINARY_URL`
7. After the first deploy, open the Render shell and run `python manage.py createsuperuser`.
8. Add treks and posts through `/admin/`.

Free hosting plans change over time, so check the current limits before you deploy.

## Known limitations and ideas

- The login tokens are kept in the browser's `localStorage`, which is simple but not the most secure option; a production site might use HTTP-only cookies instead.
- The frontend sends you back to the login page when the access token expires; it does not refresh tokens automatically.
- Sign-up has no email verification or password reset.
- Ideas for later: a trek route map (Leaflet.js), a wishlist, a rich-text editor for posts, and Swagger API docs.

## Author

Built by [hentengyatso-bot](https://github.com/hentengyatso-bot).
