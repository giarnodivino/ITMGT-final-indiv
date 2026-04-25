const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

function average(numbers) {
  if (!numbers.length) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

function classifyValue(price, avgRating) {
  if (!price || !avgRating) return "No rating yet";

  const valueScore = avgRating / price;

  if (valueScore >= 0.15) return "High Value Item";
  if (valueScore >= 0.08) return "Good Value";
  return "Lower Value";
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Server is running" });
});

app.get("/api/mashup", async (req, res) => {
  const search = (req.query.search || "").trim();

  if (!search) {
    return res.status(400).json({
      error: "Search term is required.",
    });
  }

  try {
    // API #1: Products search
    const productResponse = await axios.get(`https://dummyjson.com/products/search?q=${encodeURIComponent(search)}`);

    const products = productResponse.data.products || [];

    if (products.length === 0) {
      return res.json({
        search,
        count: 0,
        results: [],
      });
    }

    const mergedResults = await Promise.all(
      products.map(async (product, index) => {
        const mappedPostId = (index % 100) + 1;

        const commentsResponse = await axios.get(
          `https://jsonplaceholder.typicode.com/comments?postId=${mappedPostId}`,
        );

        const comments = commentsResponse.data || [];

        const ratings = comments.map((comment) => (comment.id % 5) + 1);
        const avgRating = average(ratings);

        const reviewCount = comments.length;
        const availabilityStatus = product.stock > 0 ? "In Stock" : "Out of Stock";
        const valueScore = product.price ? avgRating / product.price : 0;
        const valueClassification = classifyValue(product.price, avgRating);

        return {
          id: product.id,
          title: product.title,
          category: product.category,
          brand: product.brand || "N/A",
          price: product.price,
          stock: product.stock,
          discountPercentage: product.discountPercentage,
          api1: {
            title: product.title,
            category: product.category,
            price: product.price,
            stock: product.stock,
          },
          api2: {
            reviewCount,
            avgRating: Number(avgRating.toFixed(2)),
            sampleReview: comments[0]?.body || "No review available",
            reviewerEmail: comments[0]?.email || "N/A",
          },
          computed: {
            availabilityStatus,
            valueScore: Number(valueScore.toFixed(4)),
            valueClassification,
          },
        };
      }),
    );

    res.json({
      search,
      count: mergedResults.length,
      results: mergedResults,
    });
  } catch (error) {
    if (error.response?.status === 429) {
      return res.status(429).json({
        error: "Rate limit reached. Please wait before trying again.",
      });
    }

    return res.status(500).json({
      error: "Failed to fetch and combine API data.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
