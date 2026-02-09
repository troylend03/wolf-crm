import { IntakeForm } from "@/components/intake/intake-form";

interface IntakePageProps {
  params: Promise<{ code: string }>;
}

export default async function IntakePage({ params }: IntakePageProps) {
  const { code } = await params;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] p-4">
      <div className="w-full max-w-md">
        {/* Wolf CRM Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0E61FC]">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L2 7L12 12L22 7L12 2Z"
                fill="white"
                opacity="0.9"
              />
              <path
                d="M2 17L12 22L22 17"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 12L12 17L22 12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Wolf CRM</h1>
          <p className="mt-1 text-sm text-text-muted">
            Join our guest network
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-[#262626] bg-[#111111] p-6 shadow-2xl">
          <IntakeForm code={code} />
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-text-muted">
          Powered by Wolf CRM
        </p>
      </div>
    </div>
  );
}
