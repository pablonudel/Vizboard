import { motion } from "framer-motion";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { AnimatedPrice } from "@/components/ui/animated-price";
import { useLanguage } from "@/contexts/language-context";

interface FeatureItemProps {
  text: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ text }) => (
  <li className="flex items-center group">
    <CheckCircle2 className="h-5 w-5 mr-2 text-primary flex-shrink-0" />
    <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
      {text}
    </span>
  </li>
);

interface PlanCardProps {
  title: string;
  priceValue: number;
  priceString: string;
  billingCycle: string;
  buttonText: string;
  features: string[];
  isPopular?: boolean;
  isCurrentPlan?: boolean;
  isCompanyPlan?: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({
  title,
  priceValue,
  priceString,
  billingCycle,
  buttonText,
  features,
  isPopular = false,
  isCurrentPlan = false,
  isCompanyPlan = false,
}) => {
  const { t } = useLanguage();
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`relative flex flex-col p-6 bg-card border rounded-lg h-full hover:shadow-lg transition-all duration-300 ${
        isPopular
          ? "shadow-lg shadow-primary/50 hover:shadow-primary/70"
          : "border-border"
      } ${
        isCompanyPlan ? "shadow-lg shadow-accent/50 hover:shadow-accent/70" : ""
      }`}
    >
      {isPopular && (
        <span className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full shadow-lg">
          {t("most_popular_badge")}
        </span>
      )}
      {isCompanyPlan && (
        <span className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-accent text-accent-foreground px-4 py-1 rounded-full shadow-lg">
          {t("company_badge")}
        </span>
      )}
      <h3 className="text-2xl font-bold text-foreground">{title}</h3>
      <div className="h-16 flex items-center justify-center mb-4">
        <p className="text-4xl font-bold text-foreground">
          {priceString === t("custom_pricing") ? (
            <span className="text-4xl font-bold">{priceString}</span>
          ) : (
            <>
              <AnimatedPrice
                value={priceValue}
                className="text-4xl font-bold"
              />
              <span className="ml-1 text-lg font-normal text-muted-foreground">
                {billingCycle}
              </span>
            </>
          )}
        </p>
      </div>
      <button
        className={`mt-6 w-full py-2 rounded-md font-medium transition-colors ${
          isCurrentPlan
            ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            : isPopular || isCompanyPlan
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        }
        `}
        disabled={isCurrentPlan}
      >
        {buttonText}
      </button>
      {!isCompanyPlan ? (
        <p className="mt-2 text-sm text-center text-muted-foreground">
          {t("start_free_trial_message", {
            days: isCurrentPlan || isPopular ? "7" : "15",
          })}
        </p>
      ) : (
        <div className="mt-2 h-[20px]" />
      )}
      <Separator className="my-6" />
      <h4 className="text-lg font-semibold text-foreground">
        {t("plan_features_title")}
      </h4>
      <ul className="mt-4 space-y-3 text-left w-full flex-grow">
        {features.map((feature, index) => (
          <FeatureItem key={index} text={feature} />
        ))}
      </ul>
    </motion.div>
  );
};

export function SettingsPlansSection() {
  const [isAnnual, setIsAnnual] = useState(true);
  const { t } = useLanguage();

  const freePlanFeatures = [
    t("free_plan_feature_1"),
    t("free_plan_feature_2"),
    t("free_plan_feature_3"),
  ];

  const proPlanFeatures = [
    t("pro_plan_feature_1"),
    t("pro_plan_feature_2"),
    t("pro_plan_feature_3"),
    t("pro_plan_feature_4"),
    t("pro_plan_feature_5"),
    t("pro_plan_feature_6"),
  ];

  const teamPlanFeatures = [
    t("team_plan_feature_1"),
    t("team_plan_feature_2"),
    t("team_plan_feature_3"),
    t("team_plan_feature_4"),
    t("team_plan_feature_5"),
    t("team_plan_feature_6"),
  ];

  const companyPlanFeatures = [
    t("company_plan_feature_1"),
    t("company_plan_feature_2"),
    t("company_plan_feature_3"),
    t("company_plan_feature_4"),
  ];

  const getPrice = (monthlyPrice: number) => {
    return isAnnual ? Math.round(monthlyPrice * 10) : monthlyPrice;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center gap-4">
        <Label
          htmlFor="billing-toggle"
          className="text-lg font-medium text-muted-foreground"
        >
          {t("monthly_billing")}
        </Label>
        <Switch
          id="billing-toggle"
          checked={isAnnual}
          onCheckedChange={setIsAnnual}
          className="data-[state=checked]:bg-primary"
        />
        <Label
          htmlFor="billing-toggle"
          className="text-lg font-medium flex items-center text-muted-foreground"
        >
          {t("yearly_billing")}
          <span className="ml-2 px-2 py-0.5 bg-secondary text-secondary-foreground text-xs font-semibold rounded-full border border-border/50 shadow-sm animate-pulse-subtle">
            {t("two_months_free")}
          </span>
        </Label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <PlanCard
          title={t("free_plan_title")}
          priceValue={0}
          priceString={`$${getPrice(0)}`}
          billingCycle={isAnnual ? t("per_year") : t("per_month")}
          buttonText={t("current_plan_button")}
          features={freePlanFeatures}
          isCurrentPlan
        />
        <PlanCard
          title={t("pro_plan_title")}
          priceValue={getPrice(19)}
          priceString={`$${getPrice(19)}`}
          billingCycle={isAnnual ? t("per_year") : t("per_month")}
          buttonText={t("upgrade_plan_button")}
          features={proPlanFeatures}
          isPopular
        />
        <PlanCard
          title={t("team_plan_title")}
          priceValue={getPrice(49)}
          priceString={`$${getPrice(49)}`}
          billingCycle={isAnnual ? t("per_year") : t("per_month")}
          buttonText={t("upgrade_plan_button")}
          features={teamPlanFeatures}
        />
        <PlanCard
          title={t("company_plan_title")}
          priceValue={0}
          priceString={t("custom_pricing")}
          billingCycle={""}
          buttonText={t("contact_us_button")}
          features={companyPlanFeatures}
          isCompanyPlan
        />
      </div>
    </div>
  );
}
