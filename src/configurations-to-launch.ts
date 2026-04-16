import { workspace, WorkspaceFolder } from 'vscode'
import { logErrorLaunchConfigMissingName } from './logging'
import { ConfigurationToLaunch } from './types'

export function getWorkspaceConfigurationsToLaunch(
  workspaceFolder: WorkspaceFolder
): ConfigurationToLaunch[] {
  const launchConfig = workspace.getConfiguration('launch', workspaceFolder)
  const configurations = launchConfig.get('configurations')
  const compounds = launchConfig.get('compounds')
  return collectAutoConfigurations(configurations, compounds, workspaceFolder)
}

export function getWorkspaceFileConfigurationsToLaunch(): ConfigurationToLaunch[] {
  const launchConfig = workspace.getConfiguration('launch')
  const configurations = launchConfig.inspect('configurations')?.workspaceValue
  const compounds = launchConfig.inspect('compounds')?.workspaceValue
  const workspaceFolder = workspace.workspaceFolders?.[0]
  return collectAutoConfigurations(configurations, compounds, workspaceFolder)
}

function collectAutoConfigurations(
  configurations: unknown,
  compounds: unknown,
  workspaceFolder?: WorkspaceFolder
): ConfigurationToLaunch[] {
  const configurationsToLaunch: ConfigurationToLaunch[] = []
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
