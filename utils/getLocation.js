function getLocation(rawText) {
    let validJSON = false;
    let botLocation = {
        "server": null,
        "gametype": null,
        "lobbyname": null,
        "map": null
    };

    if (rawText[0] === '{') {
        try {
            let jsonData = JSON.parse(rawText);

            // If it's valid JSON for /locraw
            if (jsonData["server"]) {
                botLocation["server"] = jsonData["server"];
                validJSON = true;
            } else {
                throw "Error: Not /locraw";
            }

            // Overrides
            botLocation["lobbyname"] = jsonData["lobbyname"] || null;
            botLocation["gametype"] = jsonData["gametype"] || null;
            botLocation["map"] = jsonData["map"] || null;

        } catch (Exception) {
            // Not locraw
            if (Exception === "Error: Not /locraw") {
                // console.log(jsonMsg);
            }
            // Unhandled exception
            else {
                console.log(`Unhandled Exception: ${Exception}`);
            }
        }
    }

    return [botLocation, validJSON];
}

// Export for CommonJS
module.exports = { getLocation };
