const express = require('express');
const router = express.Router();
const db = require('../db');


router.get('/', async (req, res) => {
  const [cats] = await db.query('SELECT CategoryId, CategoryName FROM categories');
  res.render('categories', {
    title: 'Category Master',
    categories: cats,
    message: null
  });
});


router.post('/add', async (req, res) => {
  const { CategoryName } = req.body;
  await db.query('INSERT INTO categories (CategoryName) VALUES (?)', [CategoryName]);
  res.redirect('/categories');
});


router.post('/update', async (req, res) => {
  const { CategoryId, CategoryName } = req.body;
  await db.query('UPDATE categories SET CategoryName = ? WHERE CategoryId = ?', [CategoryName, CategoryId]);
  res.redirect('/categories');
});


router.post('/delete', async (req, res) => {
  const { CategoryId } = req.body;
  await db.query('DELETE FROM categories WHERE CategoryId = ?', [CategoryId]);
  res.redirect('/categories');
});

module.exports = router;
