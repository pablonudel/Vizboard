// Script para poblar las tablas de un store online en test1 o test2
import { Client } from "pg"
import { faker } from "@faker-js/faker"
import fs from "fs"
import path, { dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))

const categories = [
	"Electronics",
	"Books",
	"Clothing",
	"Home",
	"Toys",
	"Sports",
	"Beauty",
]

function randomFromArray(arr) {
	return arr[Math.floor(Math.random() * arr.length)]
}

function randomPrice() {
	return (Math.random() * 200 + 5).toFixed(2)
}

function randomStock() {
	return Math.floor(Math.random() * 100) + 1
}

function randomRating() {
	return Math.floor(Math.random() * 5) + 1
}

async function seed(
	dbName,
	userCount = 60,
	productCount = 60,
	saleCount = 80,
	reviewCount = 80
) {
	const client = new Client({
		host: "localhost",
		port: dbName === "vizboard_test1" ? 5433 : 5434,
		user: "postgres",
		password: "testdbpass1234",
		database: dbName,
	})
	await client.connect()

	// Ejecutar el SQL de estructura
	const schemaSQL = fs.readFileSync(
		path.join(__dirname, "./store_schema.sql"),
		"utf8"
	)
	await client.query(schemaSQL)

	// Poblar users
	const users = []
	for (let i = 0; i < userCount; i++) {
		users.push({
			name: faker.person.fullName(),
			email: faker.internet.email(),
			password: faker.internet.password(),
			address: faker.address.streetAddress(),
			city: faker.address.city(),
			country: faker.address.country(),
		})
	}
	for (const u of users) {
		await client.query(
			`INSERT INTO users (name, email, password, address, city, country) VALUES ($1,$2,$3,$4,$5,$6)`,
			[u.name, u.email, u.password, u.address, u.city, u.country]
		)
	}

	// Poblar products
	const products = []
	for (let i = 0; i < productCount; i++) {
		products.push({
			name: faker.commerce.productName(),
			description: faker.commerce.productDescription(),
			category: randomFromArray(categories),
			price: randomPrice(),
			stock: randomStock(),
		})
	}
	for (const p of products) {
		await client.query(
			`INSERT INTO products (name, description, category, price, stock) VALUES ($1,$2,$3,$4,$5)`,
			[p.name, p.description, p.category, p.price, p.stock]
		)
	}

	// Poblar sales
	for (let i = 0; i < saleCount; i++) {
		await client.query(
			`INSERT INTO sales (user_id, product_id, quantity, total) VALUES ($1,$2,$3,$4)`,
			[
				Math.floor(Math.random() * userCount) + 1,
				Math.floor(Math.random() * productCount) + 1,
				Math.floor(Math.random() * 5) + 1,
				randomPrice(),
			]
		)
	}

	// Poblar reviews
	for (let i = 0; i < reviewCount; i++) {
		await client.query(
			`INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1,$2,$3,$4)`,
			[
				Math.floor(Math.random() * userCount) + 1,
				Math.floor(Math.random() * productCount) + 1,
				randomRating(),
				faker.lorem.sentence(),
			]
		)
	}

	console.log(`Datos insertados en ${dbName}`)
	await client.end()
}

// Ejecutar para test1 y test2
if (process.argv[2] === "test1" || process.argv[2] === "test2") {
	seed(process.argv[2] === "test1" ? "vizboard_test1" : "vizboard_test2")
} else {
	console.log(
		"Usa: node scripts/seed_store.js test1  o  node scripts/seed_store.js test2"
	)
}
