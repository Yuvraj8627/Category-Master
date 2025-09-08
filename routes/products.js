const express = require('express');
const router = express.Router();
const db = require('../db');

const getCategories = async () => {
  const [categories] = await db.query('SELECT CategoryId, CategoryName FROM categories');
  return categories;
};

const getOffset = (page, pageSize) => (page - 1) * pageSize;


router.get('/', async (req, res) => {
  const pageSize = parseInt(req.query.pageSize) || 10;
  const page = parseInt(req.query.page) || 1;
  const offset = getOffset(page, pageSize);

  const [rows] = await db.query(`
    SELECT p.ProductId, p.ProductName, p.CategoryId, c.CategoryName
    FROM products p
    JOIN categories c ON p.CategoryId = c.CategoryId
    ORDER BY p.ProductId
    LIMIT ? OFFSET ?
  `, [pageSize, offset]);

  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM products');
  const totalPages = Math.ceil(total / pageSize);

  const categories = await getCategories();

  res.render('products', {
    title: 'Product Master',
    products: rows,
    categories,
    page,
    pageSize,
    totalPages
  });
});


router.post('/add', async (req, res) => {
  const { ProductName, CategoryId } = req.body;
  await db.query('INSERT INTO products (ProductName, CategoryId) VALUES (?, ?)', [ProductName, CategoryId]);
  res.redirect('/products');
});


router.post('/action', async (req, res) => {
  const { action, ProductId, ProductName, CategoryId } = req.body;

  if (action === 'update') {
    await db.query('UPDATE products SET ProductName = ?, CategoryId = ? WHERE ProductId = ?', [ProductName, CategoryId, ProductId]);
  } else if (action === 'delete') {
    await db.query('DELETE FROM products WHERE ProductId = ?', [ProductId]);
  }

  res.redirect('/products');
});

module.exports = router;
