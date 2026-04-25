# 1. Project Description

This application demonstrates how two independent APIs can be integrated into a single unified view.

The app allows users to search for and view information on related products. Along with the product information, it also shows random reviews (fetched from API 2) as a placeholder for now.

## What the app does:

- Accepts a product search
- Fetches product data from API 1
- Combines both datasets and shows it in one table
- Computes additional fields such as average rating, review count, and availability status

# 2. APIs Used

## 1. DummyJSON

link: https://dummyjson.com/docs/products

This API was used to provide product data, specifically its title, category, price, and stocks. Data from this API is used as the primary data source for the app.

## 2. JSONPlaceholder

link: https://jsonplaceholder.typicode.com

This API provides placeholder comments for each product in API 1, and is used as the secondary data source to simulate reviews.

# 3. Setup Instructions

## Prerequisite: Node.js is installed

Once the project is cloned or downloaded:

```bash
cd server
npm install

cd ../client
npm install
```

## run backend

```bash
cd server
npm run dev
```

## run frontend

```bash
cd client
npm run dev
```

# 4. Data Integration Explanation (MIS)

Since the 2 APIs used in the app do not share a direct foreign key, logical mapping was used.

When products are fetched using a search query, for each product a mappedPostId is generated based on the product's index. Comments are then fetched and then treated as the "reviews" for that product

# 5. Known Limitations

No "real" relationship between APIs

- Products and comments are mapped, having no relation to the product
  Simulated ratings
- Ratings are derived from comment IDs and not actual user ratings
  Limited filtering
- The app only features a basic search bar with nothing else

# 6. AI Usage Disclosure

This application was made with the help of AI, specifically in the frontend and overall design of the app. As the needs of this requirement is on the use of APIs, I decided to focus mainly on the backend and integration of the 2 APIs needed.
