// Script para poblar la tabla apirequestevent en vizboard_test3 desde apirequestevent.json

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
	CREATE TABLE IF NOT EXISTS apirequestevent (
	  apirequesteventid INTEGER PRIMARY KEY,
	  creationdate TIMESTAMPTZ,
	  matricule VARCHAR(20),
	  applicationcredentialsid UUID,
	  habilitationscadifid VARCHAR(20),
	  inventaireid INTEGER,
	  caisseregionale VARCHAR(50),
	  apiversion VARCHAR(20),
	  requestishttps BOOLEAN,
	  requestprotocol VARCHAR(20),
	  requestmethod VARCHAR(10),
	  requestbaseurl VARCHAR(200),
	  requestrelativeurl VARCHAR(200),
	  requestparams VARCHAR(200),
	  controlleraction VARCHAR(100),
	  requestmillisecondsduration NUMERIC,
	  requeststatuscode NUMERIC,
	  requestabsoluteurl VARCHAR(300)
	);
  `)

	// Leer el JSON
	const data = JSON.parse(
		fs.readFileSync(path.join(__dirname, "./apirequestevent.json"), "utf8")
	)

	// Insertar datos
	for (const row of data) {
		await client.query(
			`INSERT INTO apirequestevent (
		apirequesteventid, creationdate, matricule, applicationcredentialsid, habilitationscadifid, inventaireid, caisseregionale, apiversion, requestishttps, requestprotocol, requestmethod, requestbaseurl, requestrelativeurl, requestparams, controlleraction, requestmillisecondsduration, requeststatuscode, requestabsoluteurl
	  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
	  ON CONFLICT (apirequesteventid) DO NOTHING`,
			[
				row.apirequesteventid,
				row.creationdate,
				row.matricule,
				row.applicationcredentialsid,
				row.habilitationscadifid,
				row.inventaireid,
				row.caisseregionale,
				row.apiversion,
				row.requestishttps,
				row.requestprotocol,
				row.requestmethod,
				row.requestbaseurl,
				row.requestrelativeurl,
				row.requestparams,
				row.controlleraction,
				row.requestmillisecondsduration,
				row.requeststatuscode,
				row.requestabsoluteurl,
			]
		)
	}

	console.log("Datos insertados en apirequestevent.")
	await client.end()
}

main().catch((e) => {
	console.error(e)
	client.end()
})
