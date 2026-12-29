package server.partyquest;

import java.awt.*;

/** A place where a called monster comes up; team -1 is either's. */
public record CarnivalSpawnPoint(Point position, int fh, int team) {
}
