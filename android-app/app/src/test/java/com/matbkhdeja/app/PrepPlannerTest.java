package com.matbkhdeja.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;

import com.matbkhdeja.app.data.model.PrepStage;
import com.matbkhdeja.app.util.PrepPlanner;

import org.junit.Test;

import java.util.List;

public class PrepPlannerTest {

    private static final long PICKUP = 1_800_000_000_000L;

    @Test
    public void planRunsBackwardsFromPickupWithoutGaps() {
        List<PrepStage> stages = PrepPlanner.plan(PICKUP);

        assertEquals(5, stages.size());
        assertEquals(PICKUP, stages.get(4).startMillis);
        for (int index = 1; index < stages.size(); index++) {
            assertEquals(stages.get(index - 1).endMillis, stages.get(index).startMillis);
        }
        assertEquals(PICKUP - 18L * PrepPlanner.HOUR, stages.get(0).startMillis);
        assertEquals(PICKUP - 18L * PrepPlanner.HOUR, PrepPlanner.prepStart(PICKUP));
    }

    @Test
    public void activeStageTracksTheCurrentKitchenWork() {
        List<PrepStage> stages = PrepPlanner.plan(PICKUP);

        assertNull(PrepPlanner.activeStage(stages, PICKUP - 20L * PrepPlanner.HOUR));

        PrepStage marinating = PrepPlanner.activeStage(stages, PICKUP - 14L * PrepPlanner.HOUR);
        assertNotNull(marinating);
        assertEquals(PrepStage.Kind.MARINATE, marinating.kind);

        PrepStage pickup = PrepPlanner.activeStage(stages, PICKUP);
        assertNotNull(pickup);
        assertEquals(PrepStage.Kind.PICKUP, pickup.kind);
    }

    @Test
    public void progressPercentIsClamped() {
        assertEquals(0, PrepPlanner.progressPercent(PICKUP - 30L * PrepPlanner.HOUR, PICKUP));
        assertEquals(50, PrepPlanner.progressPercent(PICKUP - 9L * PrepPlanner.HOUR, PICKUP));
        assertEquals(100, PrepPlanner.progressPercent(PICKUP + PrepPlanner.HOUR, PICKUP));
    }

    @Test
    public void nextStageMovesForward() {
        List<PrepStage> stages = PrepPlanner.plan(PICKUP);
        PrepStage next = PrepPlanner.nextStage(stages, PICKUP - 13L * PrepPlanner.HOUR);
        assertNotNull(next);
        assertEquals(PrepStage.Kind.COOK, next.kind);
        assertNull(PrepPlanner.nextStage(stages, PICKUP));
    }
}
