# BloggerGo - Frontend

A React-based blogging platform where users can create, manage, and discover blog posts.

**Live Demo:** [https://bloggergo-front.vercel.app](https://bloggergo-front.vercel.app)  
**Backend API:** [https://bloggergo-back-1.onrender.com](https://bloggergo-back-1.onrender.com)

## Tech Stack

- **React 19** with Vite
- **React Router DOM v7** for client-side routing
- **Context API** for global auth state
- **Vercel** for deployment

## Features

- User registration and login with JWT authentication
- Create, edit, and delete your own blog posts
- Search for blogs by author username
- Read blogs from any author
- Update profile details (username, mobile, date of birth)
- Platform stats (total published posts)
- Responsive navbar with dropdown menu

## Project Structure

```
src/
├── components/       # Page components (Home, Login, Navbar, etc.)
├── config/
│   └── api.js        # Backend base URL config
├── contexts/
│   └── UserContext.jsx  # Auth state (login, logout, updateUserDetails)
├── App.jsx           # Route definitions
└── main.jsx          # App entry point
```

## Routes

| Path | Component | Auth Required |
|------|-----------|---------------|
| `/` | Home | No |
| `/login` | Login | No |
| `/userinfo` | Register | No |
| `/create-blog` | CreateBlog | Yes |
| `/my-blogs` | MyBlogs | Yes |
| `/update-profile` | UpdateProfile | Yes |
| `/search?q=` | SearchResults | No |
| `/read-blog/:id` | ReadBlog | No |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Environment

The API base URL is configured in `src/config/api.js`. For Vercel, set the project environment variable `VITE_API_BASE_URL` to `https://bloggergo-back-1.onrender.com` for the Production environment (and Preview if desired), then redeploy. If the variable is unset, the frontend uses that production URL by default.

For local development, create a `.env` file with:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Deployment

Deployed on Vercel. The `vercel.json` rewrites all routes to `index.html` to support SPA client-side routing.
