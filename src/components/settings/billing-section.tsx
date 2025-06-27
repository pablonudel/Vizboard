"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, Search, Download, Eye, Filter, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import Image from "next/image";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AnimatedPrice } from "@/components/ui/animated-price";
import { useLanguage } from "@/contexts/language-context";

export function SettingsBillingSection() {
  const [isLoading, setIsLoading] = useState(true);
  const [isMonthly, setIsMonthly] = useState(true);
  const [isYearly, setIsYearly] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const { t } = useLanguage();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const mockInvoiceHistory = [
    {
      id: "#012",
      date: "Dec 1, 2023",
      status: "Paid",
      amount: 0.00,
      plan: "Free Plan",
      type: "Invoice",
    },
    {
      id: "#011",
      date: "Nov 1, 2023",
      status: "Paid",
      amount: 0.00,
      plan: "Free Plan",
      type: "Invoice",
    },
    {
      id: "#010",
      date: "Oct 1, 2023",
      status: "Paid",
      amount: 0.00,
      plan: "Free Plan",
      type: "Invoice",
    },
    {
      id: "#009",
      date: "Sep 1, 2023",
      status: "Paid",
      amount: 0.00,
      plan: "Free Plan",
      type: "Invoice",
    },
    {
      id: "#008",
      date: "Aug 1, 2023",
      status: "Paid",
      amount: 0.00,
      plan: "Free Plan",
      type: "Invoice",
    },
    {
      id: "#007",
      date: "Jul 1, 2023",
      status: "Unpaid",
      amount: 20.00,
      plan: "Standard",
      type: "Invoice",
    },
    {
      id: "#006",
      date: "Jun 1, 2023",
      status: "Paid",
      amount: 20.00,
      plan: "Standard",
      type: "Invoice",
    },
    {
      id: "#005",
      date: "May 1, 2023",
      status: "Paid",
      amount: 20.00,
      plan: "Standard",
      type: "Invoice",
    },
  ];

  const getPrice = (monthlyPrice: number) => {
    return isYearly ? Math.round(monthlyPrice * 10) : monthlyPrice;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loading text={t('loading_billing_information')} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">{t('billing_title')}</h3>
        <p className="text-sm text-muted-foreground">
          {t('billing_description')}
        </p>
      </div>
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Current Plan Card */}
        <Card className="lg:col-span-2 p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-lg font-semibold">{t('free_plan_title')}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">{t('free_plan_description')}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex items-center justify-between mt-4">
              <p className="text-4xl font-bold">$0 <span className="text-base font-normal text-muted-foreground">{t('per_month')}</span></p>
              <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
                <DialogTrigger asChild>
                  <Button>{t('upgrade_button')}</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[1500px] p-0 bg-background rounded-lg shadow-xl border border-border">
                  <DialogHeader className="p-6 border-b border-border">
                    <DialogTitle className="text-3xl font-bold text-foreground">{t('choose_your_plan_title')}</DialogTitle>
                    <DialogDescription className="text-lg text-muted-foreground mt-2">
                      {t('choose_your_plan_description')}
                    </DialogDescription>
                    <div className="flex items-center justify-center space-x-2 mt-4">
                      <Label htmlFor="billing-toggle" className="text-muted-foreground">{t('monthly_billing')}</Label>
                      <Switch
                        id="billing-toggle"
                        checked={isYearly}
                        onCheckedChange={setIsYearly}
                        className="data-[state=checked]:bg-primary"
                      />
                      <Label htmlFor="billing-toggle" className="text-muted-foreground">{t('yearly_billing')}</Label>
                      <Badge className="ml-2 px-2 py-0.5 bg-secondary text-secondary-foreground text-xs font-semibold rounded-full border border-border/50 shadow-sm animate-pulse-subtle">
                        {t('two_months_free')}
                      </Badge>
                    </div>
                  </DialogHeader>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Free Plan */}
                      <Card className="bg-card border border-border rounded-lg p-6 flex flex-col h-full items-center text-center hover:shadow-lg transition-all duration-300">
                        <div className="flex items-center justify-between w-full mb-4">
                          <CardTitle className="text-2xl font-bold text-foreground">{t('free_plan_title')}</CardTitle>
                          <Badge variant="outline" className="text-xs font-semibold px-2.5 py-0.5 rounded-full">
                            <span className="inline-block w-2 h-2 mr-1 rounded-full bg-primary"></span>{t('free_badge')}
                          </Badge>
                        </div>
                        <div className="h-16 flex items-center justify-center mb-4">
                          <p className="text-4xl font-bold text-foreground">
                            <AnimatedPrice value={0} className="text-4xl font-bold" />
                            <span className="text-lg font-normal text-muted-foreground">/ {isYearly ? t('per_year') : t('per_month')}</span>
                          </p>
                        </div>
                        <ul className="space-y-3 text-left text-muted-foreground w-full flex-grow">
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('free_plan_feature_1')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('free_plan_feature_2')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('free_plan_feature_3')}</span>
                          </li>
                        </ul>
                        <div className="mt-auto w-full">
                          <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors">{t('current_plan_button')}</Button>
                        </div>
                      </Card>

                      {/* Pro Plan */}
                      <Card className="bg-card border border-border rounded-lg p-6 flex flex-col h-full items-center text-center shadow-lg shadow-primary/50 hover:shadow-primary/70 transition-all duration-300 relative">
                        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                          <Badge className="bg-primary text-primary-foreground px-4 py-1 rounded-full shadow-lg">
                            {t('most_popular_badge')}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between w-full mb-4">
                          <CardTitle className="text-2xl font-bold text-foreground">{t('pro_plan_title')}</CardTitle>
                          <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-[0.65rem] font-semibold px-1 py-0.5 rounded-full shadow-sm">
                            <span className="inline-block w-2 h-2 mr-0.5 rounded-full bg-primary-foreground animate-pulse-subtle"></span>
                            {t('pro_badge')}
                          </Badge>
                        </div>
                        <div className="h-16 flex items-center justify-center mb-4">
                          <p className="text-4xl font-bold text-foreground">
                            <AnimatedPrice value={getPrice(19)} className="text-4xl font-bold" />
                            <span className="text-lg font-normal text-muted-foreground">/ {isYearly ? t('per_year') : t('per_month')}</span>
                          </p>
                        </div>
                        <ul className="space-y-3 text-left text-muted-foreground w-full flex-grow">
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('pro_plan_feature_1')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('pro_plan_feature_2')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('pro_plan_feature_3')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('pro_plan_feature_4')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('pro_plan_feature_5')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('pro_plan_feature_6')}</span>
                          </li>
                        </ul>
                        <div className="mt-auto w-full">
                          <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300">{t('upgrade_plan_button')}</Button>
                        </div>
                      </Card>

                      {/* Team Plan */}
                      <Card className="bg-card border border-border rounded-lg p-6 flex flex-col h-full items-center text-center shadow-lg shadow-accent/50 hover:shadow-accent/70 transition-all duration-300">
                        <div className="flex items-center justify-between w-full mb-4">
                          <CardTitle className="text-2xl font-bold text-foreground">{t('team_plan_title')}</CardTitle>
                          <Badge className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-[0.65rem] font-semibold px-1 py-0.5 rounded-full shadow-sm">
                            <span className="inline-block w-2 h-2 mr-0.5 rounded-full bg-accent-foreground animate-pulse-subtle"></span>
                            {t('team_badge')}
                          </Badge>
                        </div>
                        <div className="h-16 flex items-center justify-center mb-4">
                          <p className="text-4xl font-bold text-foreground">
                            <AnimatedPrice value={getPrice(49)} className="text-4xl font-bold" />
                            <span className="text-lg font-normal text-muted-foreground">/ {isYearly ? t('per_year') : t('per_month')}</span>
                          </p>
                        </div>
                        <ul className="space-y-3 text-left text-muted-foreground w-full flex-grow">
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('team_plan_feature_1')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('team_plan_feature_2')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('team_plan_feature_3')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('team_plan_feature_4')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('team_plan_feature_5')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('team_plan_feature_6')}</span>
                          </li>
                        </ul>
                        <div className="mt-auto w-full">
                          <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300">{t('upgrade_plan_button')}</Button>
                        </div>
                      </Card>

                      {/* Company Plan */}
                      <Card className="bg-card border border-border rounded-lg p-6 flex flex-col h-full items-center text-center shadow-lg shadow-primary/50 hover:shadow-primary/70 transition-all duration-300">
                        <div className="flex items-center justify-between w-full mb-4">
                          <CardTitle className="text-2xl font-bold text-foreground">{t('company_plan_title')}</CardTitle>
                          <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-[0.65rem] font-semibold px-1 py-0.5 rounded-full shadow-sm">
                            <span className="inline-block w-2 h-2 mr-0.5 rounded-full bg-primary-foreground animate-pulse-subtle"></span>
                            {t('company_badge')}
                          </Badge>
                        </div>
                        <div className="h-16 flex items-center justify-center mb-4">
                          <p className="text-4xl font-bold text-foreground">
                            {t('custom_pricing')}
                          </p>
                        </div>
                        <ul className="space-y-3 text-left text-muted-foreground w-full flex-grow">
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('company_plan_feature_1')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('company_plan_feature_2')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('company_plan_feature_3')}</span>
                          </li>
                          <li className="flex items-center group">
                            <Check className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
                            <span className="group-hover:text-primary transition-colors">{t('company_plan_feature_4')}</span>
                          </li>
                        </ul>
                        <div className="mt-auto w-full">
                          <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300">{t('contact_us_button')}</Button>
                        </div>
                      </Card>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method Card */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-lg font-semibold">{t('payment_method_title')}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">{t('no_payment_method_added')}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Button variant="outline" className="w-full">
              {t('add_payment_method_button')}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Invoice History */}
      <div>
        <h3 className="text-lg font-medium mb-4">{t('invoice_history_title')}</h3>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t('invoice_column_title')}</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t('date_column_title')}</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t('status_column_title')}</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t('amount_column_title')}</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t('plan_column_title')}</th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">{t('actions_column_title')}</th>
                  </tr>
                </thead>
                <tbody>
                  {mockInvoiceHistory.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-border last:border-0">
                      <td className="p-4 text-sm">{invoice.id}</td>
                      <td className="p-4 text-sm">{invoice.date}</td>
                      <td className="p-4 text-sm">
                        <Badge 
                          variant={invoice.status === "Paid" ? "default" : "destructive"}
                          className={invoice.status === "Paid" ? "bg-green-500 hover:bg-green-600 text-white" : ""}
                        >
                          {invoice.status === "Paid" ? t('status_paid') : t('status_unpaid')}
                        </Badge>
                      </td>
                      <td className="p-4 text-sm">${invoice.amount.toFixed(2)}</td>
                      <td className="p-4 text-sm">{t(invoice.plan.toLowerCase() === 'standard' ? 'pro_plan' : invoice.plan.toLowerCase().replace(/ /g, '_'))}</td>
                      <td className="p-4 text-sm text-right">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 