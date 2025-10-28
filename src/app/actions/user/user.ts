"use server"

import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

export async function getUserByEmail(email: string) {
	const user = await prisma.user.findUnique({
		where: { email: email },
	})

	return user
}

export async function getUserBySession() {
	try {
		const session = await auth()
		if (!session || !session.user) {
			return { success: false, message: "Not authenticated" }
		}
		const user = await prisma.user.findUnique({
			where: { id: session.user.id },
		})
		return { success: true, user }
	} catch (error) {
		console.log(error)
		return { success: false, message: "Error fetching user" }
	}
}

export async function updateUserName(data: {
	firstName: string
	lastName: string
}) {
	try {
		const session = await auth()
		if (!session || !session.user) {
			return { success: false, message: "Not authenticated" }
		}
		await prisma.user.update({
			where: { id: session.user.id },
			data: {
				firstName: data.firstName,
				lastName: data.lastName,
				name: `${data.firstName} ${data.lastName}`,
			},
		})
		revalidatePath("/settings")
		return { success: true, message: "User updated successfully" }
	} catch (error) {
		console.log(error)
		return { success: false, message: "Error updating user" }
	}
}

export async function updateUserEmail(data: { email: string }) {
	try {
		const session = await auth()
		if (!session || !session.user) {
			return { success: false, message: "Not authenticated" }
		}
		await prisma.user.update({
			where: { id: session.user.id },
			data: {
				email: data.email.toLowerCase(),
			},
		})
		revalidatePath("/settings")
		return { success: true, message: "Email updated successfully" }
	} catch (error) {
		console.log(error)
		return { success: false, message: "Error updating email" }
	}
}

export async function updateUserPassword(data: {
	currentPassword: string
	newPassword: string
}) {
	try {
		const session = await auth()
		if (!session || !session.user) {
			return { success: false, message: "Not authenticated" }
		}
		const user = await prisma.user.findUnique({
			where: { id: session.user.id },
			select: { password: true },
		})

		if (!user) {
			return { success: false, message: "User not found" }
		}

		if (!user.password) {
			return {
				success: false,
				message: "You are connected with a social account",
			}
		}

		if (user.password && data.currentPassword === data.newPassword) {
			return {
				success: false,
				message: "New password must be different from current password",
			}
		}

		const isPasswordValid = await bcrypt.compare(
			data.currentPassword,
			user.password
		)

		if (!isPasswordValid) {
			return { success: false, message: "Current password is not correct" }
		}

		const hashedPassword = await bcrypt.hash(data.newPassword, 10)

		await prisma.user.update({
			where: { id: session.user.id },
			data: {
				password: hashedPassword,
			},
		})
		return { success: true, message: "Password updated successfully" }
	} catch (error) {
		console.log(error)
		return { success: false, message: "Error updating password" }
	}
}

export async function deleteUserAccount() {
	try {
		const session = await auth()
		if (!session || !session.user) {
			return { success: false, message: "Not authenticated" }
		}

		await prisma.user.delete({
			where: { id: session.user.id },
		})
		try {
			const cookieStore = await cookies()
			// Si la API soporta delete()
			if (typeof cookieStore.delete === "function") {
				cookieStore.delete("authjs.session-token")
			} else {
				// Fallback: setear con expiración pasada
				cookieStore.set({
					name: "authjs.session-token",
					value: "",
					path: "/",
					expires: new Date(0),
				})
			}
		} catch (err) {
			console.log("Failed to clear auth cookie:", err)
		}
		return { success: true, message: "User account deleted successfully" }
	} catch (error) {
		console.log(error)
		return { success: false, message: "Error deleting user account" }
	}
}
