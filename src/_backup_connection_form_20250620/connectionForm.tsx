// Backup del formulario de conexión antes de refactorizar a modelo 100% controlado por Zustand
// Fecha: 2025-06-20

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConnectionDraft, useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { Shield } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

// ...resto del archivo original connectionForm.tsx...
// (Se copia el archivo completo actual)
