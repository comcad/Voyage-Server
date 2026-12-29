/*
This file is part of the OdinMS Maple Story Server
Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
Matthias Butz <matze@odinms.de>
Jan Christian Meyer <vimes@odinms.de>

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation version 3 as published by
the Free Software Foundation. You may not use, modify or distribute
this program under any other version of the GNU Affero General Public
License.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */
package scripting.portal;

import client.Client;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import scripting.AbstractScriptManager;
import server.maps.Portal;

import javax.script.Invocable;
import javax.script.ScriptEngine;
import javax.script.ScriptException;
import java.util.Map;
import java.util.Queue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;

public class PortalScriptManager extends AbstractScriptManager {
    private static final Logger log = LoggerFactory.getLogger(PortalScriptManager.class);
    private static final PortalScriptManager instance = new PortalScriptManager();

    // The loaded copies of each script nobody is running right now. A script engine is for one thread at a time, so
    // players who enter a portal at the same moment each run a copy of their own.
    private final Map<String, Queue<PortalScript>> scripts = new ConcurrentHashMap<>();

    public static PortalScriptManager getInstance() {
        return instance;
    }

    private PortalScript loadPortalScript(String scriptName) throws ScriptException {
        String scriptPath = "portal/" + scriptName + ".js";
        ScriptEngine engine = getInvocableScriptEngine(scriptPath);
        if (!(engine instanceof Invocable iv)) {
            return null;
        }

        PortalScript script = iv.getInterface(PortalScript.class);
        if (script == null) {
            throw new ScriptException(String.format("Portal script \"%s\" fails to implement the PortalScript interface", scriptName));
        }

        return script;
    }

    public boolean executePortalScript(Portal portal, Client c) {
        Queue<PortalScript> idle = scripts.computeIfAbsent(portal.getScriptName(), name -> new ConcurrentLinkedQueue<>());
        PortalScript script = idle.poll();
        try {
            if (script == null) {
                script = loadPortalScript(portal.getScriptName());
            }
            if (script != null) {
                return script.enter(new PortalPlayerInteraction(c, portal));
            }
        } catch (Exception e) {
            log.warn("Portal script error in: {}", portal.getScriptName(), e);
        } finally {
            if (script != null) {
                idle.add(script);
            }
        }
        return false;
    }

    public void reloadPortalScripts() {
        scripts.clear();
    }
}