/**
 * Abstract Base Class for Location Providers
 * Ensures all providers adhere to the same contract.
 */
class LocationProvider {
  /**
   * Search for a location by query string
   * @param {string} query 
   * @returns {Promise<Array<{displayName: string, latitude: number, longitude: number, placeId: string, address: string, source: string}>>}
   */
  async search(query) {
    throw new Error('Method search() must be implemented.');
  }
}

export default LocationProvider;
