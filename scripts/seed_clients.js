// Script para poblar la tabla clients en vizboard_test3 desde clients.json

import { Client } from "pg"
import fs from "fs"
import path, { dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))

const client = new Client({
	host: "localhost",
	port: 5435, // Puerto de db_test3
	user: "postgres",
	password: "testdbpass1234",
	database: "vizboard_test3",
})

async function main() {
	await client.connect()

	// Crear tabla si no existe
	await client.query(`
	CREATE TABLE IF NOT EXISTS clients (
	  client_id INTEGER PRIMARY KEY,
	  nom VARCHAR(100),
	  prenom VARCHAR(100),
	  email VARCHAR(100),
	  telephone VARCHAR(20),
	  adresse VARCHAR(200),
	  ville VARCHAR(100),
	  pays VARCHAR(100),
	  date_inscription DATE,
	  statut_compte VARCHAR(20)
	);
  `)

	// Leer el JSON
	const data = JSON.parse(
		fs.readFileSync(path.join(__dirname, "./clients.json"), "utf8")
	)

	// Insertar datos
	for (const row of data) {
		await client.query(
			`INSERT INTO clients (client_id, nom, prenom, email, telephone, adresse, ville, pays, date_inscription, statut_compte)
	   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
	   ON CONFLICT (client_id) DO NOTHING`,
			[
				row.client_id,
				row.nom,
				row.prenom,
				row.email,
				row.telephone,
				row.adresse,
				row.ville,
				row.pays,
				row.date_inscription,
				row.statut_compte,
			]
		)
	}

	console.log("Datos insertados en clients.")
	await client.end()
}

main().catch((e) => {
	console.error(e)
	client.end()
})
