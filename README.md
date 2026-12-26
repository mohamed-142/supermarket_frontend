# Supermarket Management System - Frontend

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0EA5E9?logo=tailwindcss&logoColor=white)

Web app for running a supermarket, from the cashier screen to stock, suppliers, and reports.
It works fully in Arabic and English, including right-to-left layout.

This is a personal project and it is still in development.
The API is in [supermarket_backend](https://github.com/mohamed-142/supermarket_backend).

## Screenshots

| Cashier screen (English) | Cashier screen (Arabic) |
| :---: | :---: |
| ![Cashier screen in English](docs/screenshots/pos-english.png) | ![Cashier screen in Arabic](docs/screenshots/pos-arabic.png) |
| **Products (English)** | **Products (Arabic)** |
| ![Products in English](docs/screenshots/products.png) | ![Products in Arabic](docs/screenshots/products-arabic.png) |
| **Deliveries** | **Sales report** |
| ![Deliveries from suppliers](docs/screenshots/deliveries.png) | ![Sales report](docs/screenshots/sales-report.png) |

The screenshots use sample data.

## Features

- **Cashier screen:** barcode input, held sales, discounts, price check, and four payment methods. The main actions have keyboard shortcuts.
- **Goods sold by weight:** scan a label from an in-store scale or type the weight.
- **Stock:** products, categories, low-stock warnings, and the history of every stock change.
- **Suppliers and deliveries:** record what arrived, with photos of the invoice.
- **Customers:** addresses and account balance.
- **Reports:** sales, products, purchases, low stock, and cashier sessions.
- **Roles:** cashiers and admins see different screens.

## Tech

React 19, TypeScript, Vite, Tailwind CSS, Zustand, React Router, Axios, i18next, Vitest

## Run it

Start the [backend](https://github.com/mohamed-142/supermarket_backend) first, on port 8080. Then:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Tests

```bash
npm test
```
