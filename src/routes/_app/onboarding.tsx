import { createFileRoute } from '@tanstack/react-router'
import { BiodataEditor } from '@/components/profiles/BiodataEditor'
import { getBdLocationsFn } from '@/features/locations/server'
import { getMyProfileWorkspaceFn } from '@/features/profiles/server'

export const Route = createFileRoute('/_app/onboarding')({
  loader: async () => {
    const [locations, workspace] = await Promise.all([
      getBdLocationsFn(),
      getMyProfileWorkspaceFn(),
    ])
    return { locations, workspace }
  },
  component: OnboardingPage,
})

function OnboardingPage() {
  const { auth } = Route.useRouteContext()
  const { locations, workspace } = Route.useLoaderData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Biodata & Privacy Onboarding</h1>
        <p className="text-sm text-slate-600">
          Complete your public-safe matrimonial biodata and private contact vault to submit for approval.
        </p>
      </div>

      <BiodataEditor
        locations={locations}
        initialProfile={workspace.profile}
        initialPrivateDetails={workspace.privateDetails}
        initialPhotos={workspace.photos}
        defaultProfileFor={auth.account?.role === 'guardian' ? 'ward' : 'self'}
      />
    </div>
  )
}
