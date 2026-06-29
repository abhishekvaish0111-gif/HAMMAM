'use strict';

// Quiet the experimental warning for the built-in SQLite module
process.removeAllListeners('warning');

const path = require('node:path');
const express = require('express');
const session = require('express-session');

const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static assets
app.use(express.static(path.join(__dirname, 'public')));

// Sessions
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'change-this-secret-in-production-hammam',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 8 }, // 8 hours
  })
);

// Routes
app.use('/admin', adminRoutes);
app.use('/', publicRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('public/404', {
    title: 'Page not found',
    settings: require('./db/database').getSettings(),
    page: '404',
    currentPath: req.path,
    year: new Date().getFullYear(),
  });
});

app.listen(PORT, () => {
  console.log(`\n  Hammam Dawakhana site running:`);
  console.log(`   Website   ->  http://localhost:${PORT}`);
  console.log(`   Admin     ->  http://localhost:${PORT}/admin`);
  console.log(`   Login     ->  username: admin   password: admin123\n`);
});
