import {
  IProvider,
  IProviderRepository,
  ITorrentRelease,
  IUsenetRelease,
  ISneedexRelease
} from '#interfaces/index'

export class ProviderRepository implements IProviderRepository {
  private providers: IProvider[]

  constructor(providers: IProvider[]) {
    this.providers = providers
  }

  public async getResults(
    sneedQuery: { title: string; alias: string },
    release: ISneedexRelease
  ): Promise<(ITorrentRelease | IUsenetRelease)[]> {
    const results = await Promise.all(
      this.providers.map(provider => provider.get(sneedQuery, release))
    )
    return results.flat()
  }
}
