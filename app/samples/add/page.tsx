import { SampleForm } from "@/components/sample-form";
import { getT } from "@/lib/i18n/lang";

export default async function AddSamplePage() {
  const { t } = await getT();
  return <SampleForm t={t} />;
}
