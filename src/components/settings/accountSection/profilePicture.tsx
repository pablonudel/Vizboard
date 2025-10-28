"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"
import type { User } from "@prisma/client"
import { toast } from "sonner"

export default function ProfilePicture({ user }: { user: User }) {
	const { t } = useLanguage()
	const userInitials = `${user.firstName
		?.charAt(0)
		.toUpperCase()}${user.lastName?.charAt(0).toUpperCase()}`

	function handleImageUpload() {
		toast.info("Feature coming soon!")
	}

	return (
		<div className='flex items-center space-x-4'>
			<Avatar className='h-16 w-16'>
				{user && user.image ? (
					<AvatarImage
						src={user.image}
						alt={t("user_avatar_alt")}
						className='object-cover'
					/>
				) : (
					<AvatarFallback className='bg-gray-400 text-xl font-semibold'>
						{userInitials}
					</AvatarFallback>
				)}
			</Avatar>
			<div className='space-x-2'>
				<Button onClick={handleImageUpload}>
					{t("upload_new_picture_button")}
				</Button>
			</div>
		</div>
	)
}
