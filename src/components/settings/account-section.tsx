"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { toast } from "sonner"
import { Eye, EyeOff, Mail, Lock, PlusCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/contexts/language-context"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import { Separator } from "@/components/ui/separator"

export function SettingsAccountSection() {
  React.useEffect(() => {
    document.title = "Account";
  }, []);

  const [firstName, setFirstName] = React.useState("John")
  const [lastName, setLastName] = React.useState("Doe")
  const [email, setEmail] = React.useState("john.doe@email.com")
  const [password, setPassword] = React.useState("********")
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null)
  const [pendingAvatar, setPendingAvatar] = React.useState<string | null>(null)
  const [pendingFile, setPendingFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [isEmailDialogOpen, setIsEmailDialogOpen] = React.useState(false)
  const [newEmail, setNewEmail] = React.useState("")
  const [confirmNewEmail, setConfirmNewEmail] = React.useState("")
  const [emailDialogStep, setEmailDialogStep] = React.useState(1)
  const [otpCode, setOtpCode] = React.useState("")

  const [currentPasswordInput, setCurrentPasswordInput] = React.useState("")
  const [newPasswordInput, setNewPasswordInput] = React.useState("")

  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false)
  const [showNewPassword, setShowNewPassword] = React.useState(false)

  const userInitials = React.useMemo(() => {
    const firstInitial = firstName.charAt(0).toUpperCase()
    const lastInitial = lastName.charAt(0).toUpperCase()
    return `${firstInitial}${lastInitial}`
  }, [firstName, lastName])

  const handlePasswordChange = () => {
    if (currentPasswordInput === password) {
      if (newPasswordInput.length >= 6) {
        setPassword(newPasswordInput)
        setCurrentPasswordInput("")
        setNewPasswordInput("")
        toast.success(t('password_change_success'))
      } else {
        toast.error(t('password_too_short'))
      }
    } else {
      toast.error(t('incorrect_current_password'))
    }
  }

  const { t, language, setLanguage } = useLanguage()

  return (
    <div className="space-y-6 p-6">
      <h2 className="text-3xl font-bold tracking-tight">{t('account_settings_title')}</h2>
      <p className="text-muted-foreground">{t('account_settings_description')}</p>

      {/* Profile picture */}
      <Card>
        <CardHeader>
          <CardTitle>{t('profile_picture_title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16">
              {pendingAvatar ? (
                <AvatarImage src={pendingAvatar} alt={t('user_avatar_alt')} className="object-cover" />
              ) : avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={t('user_avatar_alt')} className="object-cover" />
              ) : (
                <AvatarFallback className="bg-gray-400 text-xl font-semibold">
                  {userInitials}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="space-x-2">
              <Input
                id="picture"
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  if (e.target.files && e.target.files[0]) {
                    const file = e.target.files[0];
                    if (!file.type.startsWith('image/')) {
                      toast.error(t('file_must_be_image_error'));
                      return;
                    }
                    if (file.size > 5 * 1024 * 1024) {
                      toast.error(t('image_size_limit_error'));
                      return;
                    }
                    setPendingAvatar(URL.createObjectURL(file));
                    setPendingFile(file);
                  } else {
                    setPendingAvatar(null);
                    setPendingFile(null);
                  }
                }}
              />
              <Button onClick={() => fileInputRef.current?.click()}>{t('upload_new_picture_button')}</Button>
              {pendingAvatar ? (
                <>
                  <Button variant="default" onClick={() => {
                    setAvatarUrl(pendingAvatar);
                    setPendingAvatar(null);
                    setPendingFile(null);
                    toast.success(t('avatar_update_success'));
                  }}>{t('save_button')}</Button>
                  <Button variant="outline" onClick={() => {
                    setPendingAvatar(null);
                    setPendingFile(null);
                    toast.info(t('avatar_update_cancelled'));
                  }}>{t('cancel_button')}</Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => {
                  setAvatarUrl(null);
                  setPendingAvatar(null);
                  setPendingFile(null);
                  toast.success(t('avatar_delete_success'));
                }}>{t('delete_picture_button')}</Button>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-500">PNG, JPEG under 5MB</p>
        </CardContent>
      </Card>

      {/* Full name */}
      <Card>
        <CardHeader>
          <CardTitle>{t('full_name_title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="firstName">{t('first_name_label')}</Label>
              <Input
                id="firstName"
                name="firstName"
                value={firstName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                autoComplete="given-name"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastName">{t('last_name_label')}</Label>
              <Input
                id="lastName"
                name="lastName"
                value={lastName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
                autoComplete="family-name"
              />
            </div>
          </div>
          <Button onClick={() => toast.success(t('full_name_update_success'))}>{t('save_changes_button')}</Button>
        </CardContent>
      </Card>

      {/* Contact email */}
      <Card>
        <CardHeader>
          <CardTitle>{t('contact_email_title')}</CardTitle>
          <CardDescription>{t('contact_email_description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-2">
            <div className="grid flex-1 gap-1">
              <Label htmlFor="email">{t('email_label')}</Label>
              <div className="relative">
                <Mail className="absolute left-2 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  className="pl-8"
                  autoComplete="email"
                  disabled
                />
              </div>
            </div>
            <Button onClick={() => setIsEmailDialogOpen(true)}>{t('change_email_button')}</Button>
          </div>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t('language')}</CardTitle>
          <CardDescription>{t('select_language')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">English</Label>
              <p className="text-sm text-muted-foreground">🇺🇸</p>
            </div>
            <Button
              variant={language === 'en' ? "default" : "outline"}
              onClick={() => setLanguage('en')}
              className={cn(
                "w-32",
                language === 'en' && "bg-primary text-primary-foreground"
              )}
            >
              {language === 'en' ? t('current_language_button') : t('select_language_button')}
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Français</Label>
              <p className="text-sm text-muted-foreground">🇫🇷</p>
            </div>
            <Button
              variant={language === 'fr' ? "default" : "outline"}
              onClick={() => setLanguage('fr')}
              className={cn(
                "w-32",
                language === 'fr' && "bg-primary text-primary-foreground"
              )}
            >
              {language === 'fr' ? t('current_language_button') : t('select_language_button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle>{t('password_title')}</CardTitle>
          <CardDescription>{t('password_description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            <div className="space-y-1">
              <Label htmlFor="current-password-main">{t('current_password_label')}</Label>
              <div className="relative">
                <Lock className="absolute left-2 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="current-password-main"
                  name="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPasswordInput}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentPasswordInput(e.target.value)}
                  className="pl-8"
                  autoComplete="current-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                >
                  {showCurrentPassword ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="sr-only">{t('toggle_password_visibility')}</span>
                </Button>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-password-main">{t('new_password_label')}</Label>
              <div className="relative">
                <Lock className="absolute left-2 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="new-password-main"
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPasswordInput}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPasswordInput(e.target.value)}
                  className="pl-8"
                  autoComplete="new-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                >
                  {showNewPassword ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="sr-only">{t('toggle_password_visibility')}</span>
                </Button>
              </div>
            </div>
          </div>
          <Button onClick={handlePasswordChange}>{t('update_password_button')}</Button>
        </CardContent>
      </Card>

      {/* Two-factor authentication */}
      <Card>
        <CardHeader>
          <CardTitle>{t('two_factor_auth_title')}</CardTitle>
          <CardDescription>{t('two_factor_auth_description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{t('2fa_status_label')}</p>
              <p className="text-sm text-muted-foreground">{t('2fa_currently_disabled')}</p>
            </div>
            <Switch checked={false} onCheckedChange={() => toast.info(t('2fa_coming_soon'))} />
          </div>
          <p className="text-sm text-muted-foreground">{t('2fa_enable_instructions')}</p>
        </CardContent>
      </Card>

      {/* Connected devices */}
      <Card>
        <CardHeader>
          <CardTitle>{t('connected_devices_title')}</CardTitle>
          <CardDescription>{t('connected_devices_description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{t('current_session_label')}</p>
              <p className="text-sm text-muted-foreground">{t('current_session_details')}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => toast.success(t('logout_current_session_success'))}>{t('logout_button')}</Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{t('other_sessions_label')}</p>
              <p className="text-sm text-muted-foreground">{t('no_other_sessions')}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => toast.success(t('logout_all_sessions_success'))}>{t('logout_all_button')}</Button>
          </div>
        </CardContent>
      </Card>

      {/* Delete account */}
      <Card>
        <CardHeader>
          <CardTitle>{t('delete_account_title')}</CardTitle>
          <CardDescription>{t('delete_account_description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t('delete_account_warning')}
          </p>
          <Button variant="destructive" onClick={() => toast.error(t('account_deletion_coming_soon'))}>
            {t('delete_account_button')}
          </Button>
        </CardContent>
      </Card>

      {/* Email Change Dialog */}
      <Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {emailDialogStep === 1
                ? t('change_email_dialog_title')
                : t('verify_email_dialog_title')}
            </DialogTitle>
            <DialogDescription>
              {emailDialogStep === 1
                ? t('change_email_dialog_description')
                : t('verify_email_dialog_description')}
            </DialogDescription>
          </DialogHeader>
          {emailDialogStep === 1 ? (
            <div className="grid gap-4 py-4">
              <div className="grid gap-1.5">
                <Label htmlFor="new-email-dialog">{t('new_email_label')}</Label>
                <Input
                  id="new-email-dialog"
                  type="email"
                  value={newEmail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewEmail(e.target.value)}
                  autoComplete="new-email"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="confirm-new-email-dialog">{t('confirm_new_email_label')}</Label>
                <Input
                  id="confirm-new-email-dialog"
                  type="email"
                  value={confirmNewEmail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmNewEmail(e.target.value)}
                  autoComplete="new-email"
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-4 py-4">
              <div className="grid gap-1.5 text-center">
                <Label htmlFor="otp-code" className="text-xl font-bold tracking-tight">
                  Enter OTP
                </Label>
                <InputOTP maxLength={6} value={otpCode} onChange={(value) => setOtpCode(value)} className="flex justify-center space-x-2">
                  <InputOTPGroup className="justify-center">
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                  </InputOTPGroup>
                  <InputOTPGroup className="justify-center">
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>
          )}
          <DialogFooter>
            {emailDialogStep === 1 ? (
              <Button
                onClick={() => {
                  if (newEmail && newEmail === confirmNewEmail && newEmail.includes('@') && newEmail.includes('.')) {
                    toast.success(t('otp_sent_success'));
                    setEmailDialogStep(2);
                  } else {
                    toast.error(t('emails_do_not_match_or_invalid'));
                  }
                }}
              >
                {t('next_button')}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  if (otpCode === "123456") { // Simulate OTP verification
                    setEmail(newEmail);
                    toast.success(t('email_change_success'));
                    setIsEmailDialogOpen(false);
                    setEmailDialogStep(1);
                  } else {
                    toast.error(t('invalid_otp'));
                  }
                }}
              >
                {t('verify_change_button')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 