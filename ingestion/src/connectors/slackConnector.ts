import { SourceDocument } from "../types";

export class SlackConnector {
  async fetchChannelDocuments(channelId: string): Promise<SourceDocument[]> {
    console.warn(
      `Slack connector is not yet implemented. Returning empty result for channel ${channelId}.`
    );
    return [];
  }
}
