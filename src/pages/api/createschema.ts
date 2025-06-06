import CreateDbSchema from "@/app/actions/project/createDbSchema";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Asegúrate de que solo se acepten solicitudes POST
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  // Ahora, el projectId se obtiene del cuerpo de la solicitud POST
  const { projectId } = req.body; 

  // Mantener el setTimeout para pruebas de UI
  await new Promise(resolve => setTimeout(resolve, 5000));

  if (typeof projectId !== "string") {
    return res.status(400).json({ success: false, error: "Missing or invalid projectId in request body." });
  }

  try {
    // Llama a tu Server Action CreateDbSchema con el projectId
    const tables = await CreateDbSchema(projectId);
    res.status(200).json({ success: true, tables });
  } catch (error) {
    // Es una buena práctica loggear el error completo en el servidor
    console.error("Error in /api/project:", error);
    // Y devolver un mensaje genérico al cliente para no exponer detalles internos
    res.status(500).json({ success: false, error: "Failed to create/update database schema." });
  }
}

// import CreateDbSchema from "@/app/actions/project/createDbSchema";
// import type { NextApiRequest, NextApiResponse } from "next";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse
// ) {
//   const { projectId } = req.query;

//   await new Promise(resolve => setTimeout(resolve, 5000));

//   if (typeof projectId !== "string") {
//     return res.status(400).json({ success: false, error: "Missing or invalid ID" });
//   }

//   try {
//     const tables = await CreateDbSchema(projectId);
//     res.status(200).json({ success: true, tables });
//   } catch (error) {
//     res.status(500).json({ success: false, error });
//   }
// }