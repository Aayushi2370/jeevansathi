const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

/* Routes */
const dashboardRoutes = require("./routes/dashboardRoutes");
const memberRoutes = require("./routes/memberRoutes");

const paymentRoutes = require("./routes/paymentRoutes");
const walletRoutes = require("./routes/walletRoutes");
const happyStoryRoutes = require("./routes/happyStoryRoutes");
const blogRoutes = require("./routes/blogRoutes");
const contactRoutes = require("./routes/contactRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const authRoutes = require("./routes/authRoutes");
const masterRoutes=require("./routes/masterRoutes");
const blogCategoryRoutes = require("./routes/blogCategoryRoutes");
const packageRoutes = require("./routes/packageRoutes");
const razorpayRoutes = require("./routes/razorpayRoutes");

const path=require("path");



/* Middleware */
app.use(cors());
app.use(express.json());

/* Test Route */
app.get("/", (req, res) => {
  res.send("Jeevansathi Backend Running...");
});

/* API Routes */
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/members", memberRoutes);

app.use("/api/payments", paymentRoutes);
app.use("/api/wallets", walletRoutes);
app.use("/api/happy-stories", happyStoryRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api", authRoutes);
app.use("/api/master",masterRoutes);
app.use("/api/blog-categories", blogCategoryRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/razorpay", razorpayRoutes);

app.use(
"/uploads",
express.static(
path.join(__dirname,"uploads")
)
);


app.use("/api/settings", settingsRoutes);
/* Start Server */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server Running On Port ${PORT}`);
});