import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
	Eye,
	EyeOff,
	Plus,
	Trash,
	Copy,
	BookOpen,
	Loader2,
	CheckCircle2,
	AlertTriangle,
	Send,
} from "lucide-react"

const mockApiKeys = [
	{
		id: "key1",
		key: "sk_live_1234abcd5678efgh",
		created: "2024-06-01",
		lastUsed: "2h ago",
		scope: "Read",
	},
	{
		id: "key2",
		key: "sk_live_8765wxyz4321lmno",
		created: "2024-05-20",
		lastUsed: "1d ago",
		scope: "Read/Write",
	},
]

const usage = {
	used: 123,
	limit: 1000,
	reset: "2024-07-01",
}

const quickstarts = [
	{
		lang: "Python",
		code: `import requests\n\nres = requests.get(\"https://api.vizboard.com/v1/projects\", headers={\"Authorization\": \"Bearer sk_live_...\"})\nprint(res.json())`,
	},
	{
		lang: "JavaScript",
		code: `fetch(\"https://api.vizboard.com/v1/projects\", {\n  headers: { Authorization: \"Bearer sk_live_...\" }\n})\n  .then(res => res.json())\n  .then(console.log);`,
	},
]

const webhookEvents = ["project.created", "project.updated", "user.invited"]
const mockWebhooks = [
	{
		id: "wh1",
		url: "https://webhook.site/1234abcd",
		event: "project.created",
		status: "active",
		lastDelivery: { status: "success", time: "2m ago" },
		deliveries: [
			{ id: 1, status: "success", time: "2m ago" },
			{ id: 2, status: "failed", time: "1d ago" },
		],
	},
	{
		id: "wh2",
		url: "https://myapp.com/api/webhook",
		event: "user.invited",
		status: "active",
		lastDelivery: { status: "failed", time: "3h ago" },
		deliveries: [{ id: 1, status: "failed", time: "3h ago" }],
	},
]

function maskKey(key: string) {
	return key.slice(0, 6) + "..." + key.slice(-4)
}

export function ApiSectionMockup() {
	const [apiKeys, setApiKeys] = useState(mockApiKeys)
	const [showKey, setShowKey] = useState<{ [id: string]: boolean }>({})
	const [creating, setCreating] = useState(false)
	const [newKey, setNewKey] = useState<string | null>(null)
	const [revoking, setRevoking] = useState<string | null>(null)
	const [tab, setTab] = useState("keys")
	const [copied, setCopied] = useState<string | null>(null)

	// Webhooks state
	const [webhooks, setWebhooks] = useState(mockWebhooks)
	const [addingWebhook, setAddingWebhook] = useState(false)
	const [webhookUrl, setWebhookUrl] = useState("")
	const [webhookEvent, setWebhookEvent] = useState(webhookEvents[0])
	const [addMsg, setAddMsg] = useState("")
	const [removingWebhook, setRemovingWebhook] = useState<string | null>(null)
	const [testingWebhook, setTestingWebhook] = useState<string | null>(null)
	const [testMsg, setTestMsg] = useState<{ [id: string]: string }>({})

	function handleCreateKey() {
		setCreating(true)
		setTimeout(() => {
			const key = `sk_live_${Math.random()
				.toString(36)
				.slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`
			const newApiKey = {
				id: Math.random().toString(36).slice(2),
				key,
				created: new Date().toISOString().slice(0, 10),
				lastUsed: "Never",
				scope: "Read/Write",
			}
			setApiKeys([newApiKey, ...apiKeys])
			setNewKey(key)
			setCreating(false)
		}, 1200)
	}

	function handleRevokeKey(id: string) {
		setRevoking(id)
		setTimeout(() => {
			setApiKeys((keys) => keys.filter((k) => k.id !== id))
			setRevoking(null)
		}, 1000)
	}

	function handleCopy(key: string, id: string) {
		navigator.clipboard.writeText(key)
		setCopied(id)
		setTimeout(() => setCopied(null), 1200)
	}

	// Webhooks logic
	function handleAddWebhook(e: React.FormEvent) {
		e.preventDefault()
		setAddingWebhook(true)
		setTimeout(() => {
			const wh = {
				id: Math.random().toString(36).slice(2),
				url: webhookUrl,
				event: webhookEvent,
				status: "active",
				lastDelivery: { status: "success", time: "just now" },
				deliveries: [],
			}
			setWebhooks((ws) => [wh, ...ws])
			setWebhookUrl("")
			setWebhookEvent(webhookEvents[0])
			setAddingWebhook(false)
			setAddMsg("Webhook added!")
			setTimeout(() => setAddMsg(""), 1500)
		}, 1000)
	}

	function handleRemoveWebhook(id: string) {
		setRemovingWebhook(id)
		setTimeout(() => {
			setWebhooks((ws) => ws.filter((w) => w.id !== id))
			setRemovingWebhook(null)
		}, 1000)
	}

	function handleTestWebhook(id: string) {
		setTestingWebhook(id)
		setTimeout(() => {
			setTestMsg((msgs) => ({
				...msgs,
				[id]: Math.random() > 0.2 ? "Delivered!" : "Failed to deliver.",
			}))
			setTestingWebhook(null)
			setTimeout(() => setTestMsg((msgs) => ({ ...msgs, [id]: "" })), 1500)
		}, 1200)
	}

	return (
		<div className='space-y-8'>
			<div>
				<h3 className='text-3xl font-bold tracking-tight'>API Access</h3>
				<p className='text-muted-foreground'>
					Manage your API keys, webhooks, and get started with our developer
					API.
				</p>
			</div>
			<Tabs value={tab} onValueChange={setTab} className='space-y-4'>
				<TabsList className='mb-4'>
					<TabsTrigger value='keys'>API Keys</TabsTrigger>
					<TabsTrigger value='quickstart'>Quickstart</TabsTrigger>
					<TabsTrigger value='webhooks'>Webhooks</TabsTrigger>
				</TabsList>
				<TabsContent value='keys'>
					<div className='flex flex-col md:flex-row gap-8'>
						<div className='flex-1'>
							<div className='flex items-center justify-between mb-4'>
								<span className='font-medium text-lg'>Your API Keys</span>
								<Button
									onClick={handleCreateKey}
									disabled={creating}
									className='gap-1.5'>
									{creating ? (
										<Loader2 className='animate-spin size-4' />
									) : (
										<Plus className='size-4' />
									)}
									New API Key
								</Button>
							</div>
							{newKey && (
								<div className='mb-4 p-3 rounded border bg-green-50 dark:bg-green-900/20 flex items-center gap-2'>
									<span className='font-mono text-green-800 dark:text-green-200'>
										{newKey}
									</span>
									<Button
										size='sm'
										variant='outline'
										onClick={() => handleCopy(newKey, "new")}>
										{copied === "new" ? "Copied!" : <Copy className='size-4' />}
									</Button>
									<span className='text-xs text-muted-foreground'>
										Copy and save this key now. You won&#39;t see it again!
									</span>
								</div>
							)}
							<div className='overflow-x-auto border rounded-md bg-white dark:bg-neutral-900'>
								<table className='min-w-full'>
									<thead>
										<tr className='bg-muted'>
											<th className='px-4 py-2 text-left'>Key</th>
											<th className='px-4 py-2 text-left'>Created</th>
											<th className='px-4 py-2 text-left'>Last Used</th>
											<th className='px-4 py-2 text-left'>Scope</th>
											<th className='px-4 py-2 text-left'>Actions</th>
										</tr>
									</thead>
									<tbody>
										{apiKeys.length === 0 ? (
											<tr>
												<td
													colSpan={5}
													className='text-center text-muted-foreground py-8'>
													No API keys yet.
												</td>
											</tr>
										) : (
											apiKeys.map((k) => (
												<tr
													key={k.id}
													className='border-t hover:bg-muted/40 transition'>
													<td className='px-4 py-2 font-mono'>
														{showKey[k.id] ? k.key : maskKey(k.key)}
														<Button
															size='icon'
															variant='ghost'
															className='ml-1'
															onClick={() =>
																setShowKey((s) => ({ ...s, [k.id]: !s[k.id] }))
															}>
															{showKey[k.id] ? (
																<EyeOff className='size-4' />
															) : (
																<Eye className='size-4' />
															)}
														</Button>
														<Button
															size='icon'
															variant='ghost'
															className='ml-1'
															onClick={() => handleCopy(k.key, k.id)}>
															{copied === k.id ? (
																<span className='text-xs'>Copied!</span>
															) : (
																<Copy className='size-4' />
															)}
														</Button>
													</td>
													<td className='px-4 py-2'>{k.created}</td>
													<td className='px-4 py-2'>{k.lastUsed}</td>
													<td className='px-4 py-2'>{k.scope}</td>
													<td className='px-4 py-2'>
														<Button
															variant='destructive'
															size='sm'
															className='gap-1.5'
															onClick={() => handleRevokeKey(k.id)}
															disabled={revoking === k.id}>
															{revoking === k.id ? (
																<Loader2 className='animate-spin size-4' />
															) : (
																<Trash className='size-4' />
															)}
															Revoke
														</Button>
													</td>
												</tr>
											))
										)}
									</tbody>
								</table>
							</div>
							<div className='mt-6 flex flex-col gap-2'>
								<span className='font-medium'>Usage</span>
								<div className='flex items-center gap-4'>
									<div className='flex-1 h-2 bg-muted rounded-full overflow-hidden'>
										<div
											className='h-2 bg-primary rounded-full'
											style={{ width: `${(usage.used / usage.limit) * 100}%` }}
										/>
									</div>
									<span className='text-xs text-muted-foreground'>
										{usage.used}/{usage.limit} calls
									</span>
								</div>
								<span className='text-xs text-muted-foreground'>
									Resets: {usage.reset}
								</span>
							</div>
						</div>
						<div className='flex-1 min-w-[320px]'>
							<div className='mb-4 flex items-center gap-2'>
								<BookOpen className='size-5 text-primary' />
								<span className='font-medium'>API Documentation</span>
								<a
									href='https://docs.vizboard.com'
									target='_blank'
									rel='noopener'
									className='ml-auto text-primary underline text-sm'>
									View full docs
								</a>
							</div>
							<div className='bg-muted/50 rounded-md p-4'>
								<span className='font-medium text-sm'>Base URL:</span>
								<div className='font-mono text-xs mb-2'>
									https://api.vizboard.com/v1/
								</div>
								<span className='font-medium text-sm'>Authentication:</span>
								<div className='font-mono text-xs mb-2'>
									Authorization: Bearer &lt;API_KEY&gt;
								</div>
							</div>
						</div>
					</div>
				</TabsContent>
				<TabsContent value='quickstart'>
					<div className='grid md:grid-cols-2 gap-8'>
						{quickstarts.map((qs) => (
							<div key={qs.lang} className='bg-muted/50 rounded-md p-4'>
								<div className='flex items-center gap-2 mb-2'>
									<span className='font-medium'>{qs.lang} Quickstart</span>
									<Button
										size='icon'
										variant='ghost'
										onClick={() => handleCopy(qs.code, qs.lang)}>
										{copied === qs.lang ? (
											<span className='text-xs'>Copied!</span>
										) : (
											<Copy className='size-4' />
										)}
									</Button>
								</div>
								<pre className='bg-black/80 text-white text-xs rounded p-3 overflow-x-auto'>
									<code>{qs.code}</code>
								</pre>
							</div>
						))}
					</div>
				</TabsContent>
				<TabsContent value='webhooks'>
					<div className='flex flex-col md:flex-row gap-8'>
						<div className='flex-1'>
							<div className='flex items-center justify-between mb-4'>
								<span className='font-medium text-lg'>Your Webhooks</span>
								<Button
									onClick={() => setAddingWebhook((a) => !a)}
									className='gap-1.5'
									variant={addingWebhook ? "outline" : "default"}>
									<Plus className='size-4' />{" "}
									{addingWebhook ? "Cancel" : "Add Webhook"}
								</Button>
							</div>
							{addingWebhook && (
								<form
									onSubmit={handleAddWebhook}
									className='mb-4 flex flex-col sm:flex-row gap-2 items-start sm:items-center p-3 rounded border bg-muted/30'>
									<Input
										type='url'
										placeholder='Webhook URL'
										className='w-64'
										value={webhookUrl}
										onChange={(e) => setWebhookUrl(e.target.value)}
										required
									/>
									<select
										className='border rounded px-2 py-1'
										value={webhookEvent}
										onChange={(e) => setWebhookEvent(e.target.value)}>
										{webhookEvents.map((ev) => (
											<option key={ev} value={ev}>
												{ev}
											</option>
										))}
									</select>
									<Button
										type='submit'
										disabled={addingWebhook || !webhookUrl}
										className='gap-1.5'>
										{addingWebhook ? (
											<Loader2 className='animate-spin size-4' />
										) : (
											<Send className='size-4' />
										)}
										Add
									</Button>
									{addMsg && (
										<span className='text-green-700 text-xs ml-2'>
											{addMsg}
										</span>
									)}
								</form>
							)}
							<div className='overflow-x-auto border rounded-md bg-white dark:bg-neutral-900'>
								<table className='min-w-full'>
									<thead>
										<tr className='bg-muted'>
											<th className='px-4 py-2 text-left'>URL</th>
											<th className='px-4 py-2 text-left'>Event</th>
											<th className='px-4 py-2 text-left'>Last Delivery</th>
											<th className='px-4 py-2 text-left'>Actions</th>
										</tr>
									</thead>
									<tbody>
										{webhooks.length === 0 ? (
											<tr>
												<td
													colSpan={4}
													className='text-center text-muted-foreground py-8'>
													No webhooks yet.
												</td>
											</tr>
										) : (
											webhooks.map((w) => (
												<tr
													key={w.id}
													className='border-t hover:bg-muted/40 transition'>
													<td
														className='px-4 py-2 font-mono max-w-[220px] truncate'
														title={w.url}>
														{w.url}
													</td>
													<td className='px-4 py-2 text-xs'>{w.event}</td>
													<td className='px-4 py-2 flex items-center gap-2'>
														{w.lastDelivery.status === "success" ? (
															<CheckCircle2 className='text-green-500 size-4' />
														) : (
															<AlertTriangle className='text-red-500 size-4' />
														)}
														<span className='text-xs'>
															{w.lastDelivery.status === "success"
																? "Success"
																: "Failed"}{" "}
															({w.lastDelivery.time})
														</span>
													</td>
													<td className='px-4 py-2 flex gap-2'>
														<Button
															size='sm'
															variant='outline'
															className='gap-1.5'
															onClick={() => handleTestWebhook(w.id)}
															disabled={testingWebhook === w.id}>
															{testingWebhook === w.id ? (
																<Loader2 className='animate-spin size-4' />
															) : (
																<Send className='size-4' />
															)}
															Test
														</Button>
														<Button
															size='sm'
															variant='destructive'
															className='gap-1.5'
															onClick={() => handleRemoveWebhook(w.id)}
															disabled={removingWebhook === w.id}>
															{removingWebhook === w.id ? (
																<Loader2 className='animate-spin size-4' />
															) : (
																<Trash className='size-4' />
															)}
															Remove
														</Button>
													</td>
												</tr>
											))
										)}
									</tbody>
								</table>
							</div>
						</div>
						<div className='flex-1 min-w-[320px]'>
							<div className='mb-4 font-medium flex items-center gap-2'>
								<BookOpen className='size-5 text-primary' />
								Webhook Delivery History
							</div>
							<div className='bg-muted/50 rounded-md p-4 max-h-[320px] overflow-y-auto'>
								{webhooks.length === 0 ? (
									<div className='text-muted-foreground text-sm'>
										No deliveries yet.
									</div>
								) : (
									webhooks.map((w) => (
										<div key={w.id} className='mb-4'>
											<div className='font-mono text-xs mb-1'>
												{w.url}{" "}
												<span className='text-muted-foreground'>
													({w.event})
												</span>
											</div>
											{w.deliveries.length === 0 ? (
												<div className='text-xs text-muted-foreground mb-2'>
													No deliveries yet.
												</div>
											) : (
												w.deliveries.map((d) => (
													<div
														key={d.id}
														className='flex items-center gap-2 text-xs mb-1'>
														{d.status === "success" ? (
															<CheckCircle2 className='text-green-500 size-4' />
														) : (
															<AlertTriangle className='text-red-500 size-4' />
														)}
														<span>
															{d.status === "success" ? "Success" : "Failed"} -{" "}
															{d.time}
														</span>
													</div>
												))
											)}
											{testMsg[w.id] && (
												<div
													className={`text-xs mt-1 ${
														testMsg[w.id].includes("Delivered")
															? "text-green-600"
															: "text-red-600"
													}`}>
													{testMsg[w.id]}
												</div>
											)}
										</div>
									))
								)}
							</div>
						</div>
					</div>
				</TabsContent>
			</Tabs>
		</div>
	)
}
