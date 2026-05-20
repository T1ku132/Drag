const express = require("express");
const router = express.Router();
const pool = require("../db");


router.get("/books", async (req, res) => {
    try{
        const result = await pool.query(`
            SELECT b.*, u.full_name AS added_by_name 
            FROM books b 
            LEFT JOIN users u ON b.added_by = u.id 
            ORDER BY b.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка получения данных" });
    }
});


router.get("/loans", async (req, res) => {
    try{
        const result = await pool.query(`
            SELECT 
                bl.id,
                b.title AS book_title,
                r.full_name AS reader_name,
                l.full_name AS librarian_name,
                bl.loan_date,
                bl.due_date,
                bl.return_date,
                bl.status
            FROM book_loans bl
            JOIN books b ON bl.book_id = b.id
            JOIN users r ON bl.reader_id = r.id
            JOIN users l ON bl.librarian_id = l.id
            ORDER BY bl.loan_date DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка получения данных" });
    }
});


router.get("/users", async (req, res) => {
    try{
        const result = await pool.query(`
            SELECT 
                id,
                full_name AS "ФИО",
                email AS "Почта",
                login AS "Логин",
                '***' AS "Пароль",
                role AS "Роль",
                TO_CHAR(created_at, 'DD.MM.YYYY') AS "Дата регистрации"
            FROM users 
            ORDER BY created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка получения данных" });
    }
});

module.exports = router;