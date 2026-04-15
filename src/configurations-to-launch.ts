import { workspace, WorkspaceFolder } from 'vscode'
import { logErrorLaunchConfigMissingName } from './logging'
import { ConfigurationToLaunch } from './types'

export function getWorkspaceConfigurationsToLaunch(
  workspaceFolder: WorkspaceFolder
): ConfigurationToLaunch[] {
  const configurationsToLaunch: ConfigurationToLaunch[] = []
  const launchConfig = workspace.getConfiguration('launch', workspaceFolder)
  const configurations = launchConfig.get('configurations')
  const compounds = launchConfig.get('compounds')
  const collect = (entries: unknown) => {
    if (!Array.isArray(entries)) return
    entries.forEach((entry) => {
      if (entry.auto === true) {
        const name: string | undefined = entry.name
        if (typeof name !== 'string') {
          logErrorLaunchConfigMissingName(entry)
          return
        }
        configurationsToLaunch.push({ name, workspaceFolder })
      }
    })
  }
  collect(configurations)
  collect(compounds)
  return configurationsToLaunch
}
