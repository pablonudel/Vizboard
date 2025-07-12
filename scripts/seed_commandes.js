// Script para poblar la tabla commandes en vizboard_test3 desde commandes.json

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
	CREATE TABLE IF NOT EXISTS commandes (
	  commande_id INTEGER PRIMARY KEY,
	  client_id INTEGER,
	  date_commande TIMESTAMP,
	  date_livraison_prevue DATE,
	  date_livraison_reelle DATE,
	  statut VARCHAR(50),
	  montant_total NUMERIC(10,2),
	  mode_paiement VARCHAR(50),
	  adresse_livraison VARCHAR(200),
	  frais_livraison NUMERIC(10,2),
	  notes TEXT
	);
  `)

	// Leer el JSON
	const data = JSON.parse(
		fs.readFileSync(path.join(__dirname, "./commandes.json"), "utf8")
	)

	// Insertar datos
	for (const row of data) {
		await client.query(
			`INSERT INTO commandes (commande_id, client_id, date_commande, date_livraison_prevue, date_livraison_reelle, statut, montant_total, mode_paiement, adresse_livraison, frais_livraison, notes)
	   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
	   ON CONFLICT (commande_id) DO NOTHING`,
			[
				row.commande_id,
				row.client_id,
				row.date_commande,
				row.date_livraison_prevue,
				row.date_livraison_reelle,
				row.statut,
				row.montant_total,
				row.mode_paiement,
				row.adresse_livraison,
				row.frais_livraison,
				row.notes,
			]
		)
	}

	console.log("Datos insertados en commandes.")
	await client.end()
}

main().catch((e) => {
	console.error(e)
	client.end()
})
