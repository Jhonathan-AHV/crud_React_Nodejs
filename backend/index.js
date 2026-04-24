require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("MongoDB conectado"))
.catch(err => console.log(err));

/* MODELO */
const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: Number,
  description: String
});

const Product = mongoose.model("Product", ProductSchema);

/* RUTA TEST */
app.get("/", (req, res) => {
  res.send("Servidor funcionando 🚀");
});

/* GET TODOS */
app.get("/api/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

/* CREAR */
app.post("/api/products", async (req, res) => {
  const nuevo = new Product(req.body);
  await nuevo.save();
  res.json(nuevo);
});

/* EDITAR */
app.put("/api/products/:id", async (req, res) => {
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

/* ELIMINAR */
app.delete("/api/products/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Producto eliminado" });
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor en puerto ${process.env.PORT}`);
});