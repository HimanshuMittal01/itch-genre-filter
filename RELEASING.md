# Releasing a new version

For the maintainer: only the owner of the Chrome Web Store listing can do this. To run the extension from source, see [Install](README.md#install).

1. Raise `version` in `extension/manifest.json`, for example `1.0.0` to `1.0.1`. The store rejects a version it already has.
2. Commit and push the change.
3. Build the zip from the repository root:

   ```sh
   rm -f itch-genre-filter.zip
   (cd extension && zip -r ../itch-genre-filter.zip . -x '*.DS_Store')
   ```

4. Open the extension in the [developer dashboard](https://chrome.google.com/webstore/devconsole), then **Package** > **Upload new package**.
5. Submit for review.

The images used in the store listing are in [`assets/`](assets/).
