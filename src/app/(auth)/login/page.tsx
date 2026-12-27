import { AuthForm } from "@/components/auth-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { confirm } = await searchParams;
  return <AuthForm mode="login" notice={confirm ? "If you confirmed your email, you can log in now." : undefined} />;
}
