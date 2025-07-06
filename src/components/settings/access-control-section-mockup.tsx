import React, { useState } from "react"
import {
	Select,
	SelectTrigger,
	SelectContent,
	SelectItem,
	SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Trash, Send, Loader2 } from "lucide-react"

// Types
interface Member {
	id: string
	name: string
	email: string
	role: Role
}

type Role = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"

interface Db {
	id: string
	title: string
	description: string
	members: Member[]
}

const mockDbs: Db[] = [
	{
		id: "db1",
		title: "Production Database",
		description: "Main production data store.",
		members: [
			{
				id: "1",
				name: "Alice Dupont",
				email: "alice@email.com",
				role: "OWNER",
			},
			{ id: "2", name: "Bob Martin", email: "bob@email.com", role: "ADMIN" },
			{
				id: "3",
				name: "Clara Lopez",
				email: "clara@email.com",
				role: "MEMBER",
			},
		],
	},
	{
		id: "db2",
		title: "Analytics DB",
		description: "For analytics and reporting.",
		members: [
			{
				id: "1",
				name: "Alice Dupont",
				email: "alice@email.com",
				role: "OWNER",
			},
			{
				id: "4",
				name: "David Smith",
				email: "david@email.com",
				role: "VIEWER",
			},
		],
	},
]

const roles: Role[] = ["OWNER", "ADMIN", "MEMBER", "VIEWER"]
const roleColors: Record<Role, string> = {
	OWNER: "bg-purple-100 text-purple-700 border-purple-300",
	ADMIN: "bg-blue-100 text-blue-700 border-blue-300",
	MEMBER: "bg-green-100 text-green-700 border-green-300",
	VIEWER: "bg-gray-100 text-gray-700 border-gray-300",
}

function getInitials(name: string) {
	return name
		.split(" ")
		.map((n: string) => n[0])
		.join("")
		.toUpperCase()
}

function RoleBadge({ role }: { role: Role }) {
	return (
		<span
			className={`inline-block px-2 py-0.5 rounded border text-xs font-semibold ${roleColors[role]}`}
			title={role.charAt(0) + role.slice(1).toLowerCase()}>
			{role.charAt(0) + role.slice(1).toLowerCase()}
		</span>
	)
}

interface MemberRowProps {
	m: Member
	roles: Role[]
	onRoleChange: (memberId: string, newRole: Role) => void
	onRemove: (m: Member) => void
	disableRole: boolean
}

function MemberRow({
	m,
	roles,
	onRoleChange,
	onRemove,
	disableRole,
}: MemberRowProps) {
	return (
		<tr className='border-t hover:bg-muted/40 transition'>
			<td className='px-4 py-2 flex items-center gap-2'>
				<span className='inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted text-lg font-bold border border-border'>
					{getInitials(m.name)}
				</span>
				<span>{m.name}</span>
			</td>
			<td className='px-4 py-2 text-sm text-muted-foreground'>{m.email}</td>
			<td className='px-4 py-2'>
				<div className='flex items-center gap-2'>
					<Select
						value={m.role}
						disabled={disableRole}
						onValueChange={(val) => onRoleChange(m.id, val as Role)}>
						<SelectTrigger className='w-32'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{roles.map((r: Role) => (
								<SelectItem key={r} value={r}>
									{r.charAt(0) + r.slice(1).toLowerCase()}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<RoleBadge role={m.role} />
				</div>
			</td>
			<td className='px-4 py-2'>
				{m.role !== "OWNER" && (
					<Button
						variant='destructive'
						size='sm'
						className='gap-1.5'
						onClick={() => onRemove(m)}
						title='Remove member'>
						<Trash className='size-4' /> Remove
					</Button>
				)}
			</td>
		</tr>
	)
}

export function AccessControlSectionMockup() {
	const [selectedDb, setSelectedDb] = useState(mockDbs[0].id)
	const [inviteEmail, setInviteEmail] = useState("")
	const [inviteRole, setInviteRole] = useState("MEMBER")
	const [dbs, setDbs] = useState(mockDbs)
	const [removing, setRemoving] = useState<Member | null>(null) // member to remove
	const [inviteMsg, setInviteMsg] = useState("")
	const [inviteLoading, setInviteLoading] = useState(false)

	const db = dbs.find((d) => d.id === selectedDb)

	if (!db) {
		return (
			<div className='h-[200px] flex items-center justify-center text-muted-foreground border border-border rounded-md'>
				No database selected or available.
			</div>
		)
	}

	function handleRoleChange(memberId: string, newRole: Role) {
		if (!db) return
		setDbs((dbs) =>
			dbs.map((d) =>
				d.id !== db.id
					? d
					: {
							...d,
							members: d.members.map((m) =>
								m.id === memberId ? { ...m, role: newRole } : m
							),
					  }
			)
		)
	}

	function handleRemove(member: Member) {
		setRemoving(member)
	}

	function confirmRemove() {
		if (!db || !removing) return
		setDbs((dbs) =>
			dbs.map((d) =>
				d.id !== db.id
					? d
					: {
							...d,
							members: d.members.filter((m) => m.id !== removing.id),
					  }
			)
		)
		setRemoving(null)
	}

	function handleInvite(e: React.FormEvent) {
		e.preventDefault()
		if (!inviteEmail || !db) return
		setInviteLoading(true)
		setTimeout(() => {
			setDbs((dbs) =>
				dbs.map((d) =>
					d.id !== db.id
						? d
						: {
								...d,
								members: [
									...d.members,
									{
										id: Math.random().toString(36).slice(2),
										name: inviteEmail.split("@")[0],
										email: inviteEmail,
										role: inviteRole as Role,
									},
								],
						  }
				)
			)
			setInviteMsg(`Invitation sent to ${inviteEmail}`)
			setInviteEmail("")
			setInviteRole("MEMBER")
			setInviteLoading(false)
			setTimeout(() => setInviteMsg(""), 2000)
		}, 1000)
	}

	return (
		<div className='space-y-6'>
			<div>
				<h3 className='text-3xl font-bold tracking-tight'>Access Control</h3>
				<p className='text-muted-foreground'>
					Manage who can access and modify each database in your project. Assign
					roles to control permissions.
				</p>
			</div>
			<div className='flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-4'>
				<div className='flex flex-col gap-1'>
					<span className='font-medium'>Select Database:</span>
					<Select value={selectedDb} onValueChange={setSelectedDb}>
						<SelectTrigger className='w-56'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{dbs.map((db) => (
								<SelectItem key={db.id} value={db.id}>
									{db.title}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<span className='text-xs text-muted-foreground mt-1'>
						{db.description}
					</span>
				</div>
			</div>
			<div className='overflow-x-auto border rounded-md bg-white dark:bg-neutral-900'>
				<table className='min-w-full'>
					<thead>
						<tr className='bg-muted'>
							<th className='px-4 py-2 text-left'>Name</th>
							<th className='px-4 py-2 text-left'>Email</th>
							<th className='px-4 py-2 text-left'>Role</th>
							<th className='px-4 py-2 text-left'>Actions</th>
						</tr>
					</thead>
					<tbody>
						{db.members.length === 0 ? (
							<tr>
								<td
									colSpan={4}
									className='text-center text-muted-foreground py-8'>
									No members for this database.
								</td>
							</tr>
						) : (
							db.members.map((m) => (
								<MemberRow
									key={m.id}
									m={m}
									roles={roles}
									onRoleChange={handleRoleChange}
									onRemove={handleRemove}
									disableRole={m.role === "OWNER"}
								/>
							))
						)}
					</tbody>
				</table>
			</div>
			<div className='my-6 border-t pt-6'>
				<h4 className='font-medium mb-2'>Invite a new member</h4>
				<form
					className='flex flex-col sm:flex-row gap-2 items-start sm:items-center'
					onSubmit={handleInvite}>
					<input
						type='email'
						placeholder='Email'
						className='border rounded px-2 py-1 w-56'
						value={inviteEmail}
						onChange={(e) => setInviteEmail(e.target.value)}
						required
					/>
					<Select value={inviteRole} onValueChange={setInviteRole}>
						<SelectTrigger className='w-32'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{roles
								.filter((r) => r !== "OWNER")
								.map((r) => (
									<SelectItem key={r} value={r}>
										{r.charAt(0) + r.slice(1).toLowerCase()}
									</SelectItem>
								))}
						</SelectContent>
					</Select>
					<Button type='submit' className='gap-1.5' disabled={inviteLoading}>
						{inviteLoading ? (
							<Loader2 className='animate-spin size-4' />
						) : (
							<Send className='size-4' />
						)}
						Invite
					</Button>
				</form>
				{inviteMsg && (
					<div className='text-green-600 text-sm mt-2'>{inviteMsg}</div>
				)}
			</div>
			<div className='mt-8 text-xs text-muted-foreground'>
				<b>Roles:</b> <RoleBadge role='OWNER' /> (full access),{" "}
				<RoleBadge role='ADMIN' /> (manage members & settings),{" "}
				<RoleBadge role='MEMBER' /> (edit & use), <RoleBadge role='VIEWER' />{" "}
				(read-only)
			</div>
			{/* Remove confirmation dialog */}
			{removing && (
				<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/30'>
					<div className='bg-white dark:bg-neutral-900 rounded-lg shadow-lg p-6 min-w-[300px] border'>
						<div className='mb-4'>
							Remove <b>{removing.name}</b> from <b>{db.title}</b>?
						</div>
						<div className='flex gap-2 justify-end'>
							<button
								className='px-3 py-1 rounded border'
								onClick={() => setRemoving(null)}>
								Cancel
							</button>
							<button
								className='px-3 py-1 rounded bg-red-500 text-white'
								onClick={confirmRemove}>
								Remove
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}
