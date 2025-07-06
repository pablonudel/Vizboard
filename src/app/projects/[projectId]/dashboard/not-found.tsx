/* eslint-disable @next/next/no-html-link-for-pages */
import { Button } from "@/components/ui/button"

export default function NotFound() {
	return (
		<div className='flex h-dvh w-full items-center text-center justify-center'>
			<div>
				<h1 className='text-4xl font-bold'>Vizboard</h1>
				<span className='text-9xl font-extrabold'>404</span>
				<p className='mb-10'>Could not find requested resource</p>
				<Button asChild>
					<a href='/'>Return Home</a>
				</Button>
			</div>
		</div>
	)
}
