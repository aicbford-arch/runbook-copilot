"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlackConnector = void 0;
class SlackConnector {
    async fetchChannelDocuments(channelId) {
        console.warn(`Slack connector is not yet implemented. Returning empty result for channel ${channelId}.`);
        return [];
    }
}
exports.SlackConnector = SlackConnector;
