const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config(); // Carga las variables del .env
const Product = require('./models/Product');
const app = express();
const PORT = process.env.PORT || 3000;

// — MIDDLEWARES
app.use(cors()); // Acepta peticiones desde React (otro puerto)
app.use(express.json()); // Parsea el body de las peticiones como JSON

// — CONEXIÓN A MONGODB ATLAS
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Conectado a MongoDB Atlas'))
  .catch((err) => {
    console.error('❌ Error de conexión:', err.message);
    process.exit(1); // Detiene el servidor si no puede conectar
  });

// — READ ALL - GET /api/products
// Devuelve todos los productos, ordenados del más reciente al más antiguo
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product
      .find({}) // {} = sin filtro, trae todo
      .sort({ createdAt: -1 }); // -1 = más reciente primero
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// — READ ONE - GET /api/products/:id
// Busca un producto por su ID único
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(product);
  } catch (err) {
    // Si el id no tiene formato válido de ObjectId, mongoose lanza error
    res.status(400).json({ error: 'ID inválido' });
  }
});

// — CREATE - POST /api/products
// Crea un nuevo producto con los datos del body
app.post('/api/products', async (req, res) => {
  try {
    const product = new Product({
      name: req.body.name,
      price: req.body.price,
      stock: req.body.stock,
      description: req.body.description,
    });
    
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// — UPDATE - PUT /api/products/:id
// Actualiza un producto existente (reemplazo completo)
app.put('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        price: req.body.price,
        stock: req.body.stock,
        description: req.body.description,
      },
      { new: true, runValidators: true } // new: true retorna el doc actualizado
    );
    
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// — DELETE - DELETE /api/products/:id
// Elimina permanentemente el documento de la colección
app.delete('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// — INICIAR SERVIDOR
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});