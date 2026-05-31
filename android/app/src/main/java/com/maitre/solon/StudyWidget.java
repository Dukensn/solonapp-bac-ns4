package com.maitre.solon;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * StudyWidget
 * ────────────
 * Widget d'écran d'accueil Android.
 * Affiche la liste des sujets à réviser pour le BAC sans ouvrir l'app.
 *
 * Données lues depuis SharedPreferences "solon_widget" → clé "widget_data"
 * Mises à jour déclenchées par WidgetPlugin.java (depuis JS) ou toutes les 30 min.
 *
 * Format JSON attendu :
 * {
 *   "subjects": [
 *     { "matiere": "SVT", "title": "La photosynthèse", "statut": "aider" },
 *     ...
 *   ],
 *   "updatedAt": 1234567890
 * }
 */
public class StudyWidget extends AppWidgetProvider {

    /** Nombre max de lignes affichées dans le widget */
    private static final int MAX_ROWS = 5;

    /** IDs des rows dans le layout widget_study.xml */
    private static final int[] ROW_IDS = {
        R.id.widget_row_1,
        R.id.widget_row_2,
        R.id.widget_row_3,
        R.id.widget_row_4,
        R.id.widget_row_5,
    };

    /** IDs des TextViews "matiere" */
    private static final int[] MATIERE_IDS = {
        R.id.widget_matiere_1,
        R.id.widget_matiere_2,
        R.id.widget_matiere_3,
        R.id.widget_matiere_4,
        R.id.widget_matiere_5,
    };

    /** IDs des TextViews "title" */
    private static final int[] TITLE_IDS = {
        R.id.widget_title_1,
        R.id.widget_title_2,
        R.id.widget_title_3,
        R.id.widget_title_4,
        R.id.widget_title_5,
    };

    /** IDs des TextViews "status badge" */
    private static final int[] STATUS_IDS = {
        R.id.widget_status_1,
        R.id.widget_status_2,
        R.id.widget_status_3,
        R.id.widget_status_4,
        R.id.widget_status_5,
    };

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, widgetId);
        }
    }

    // ── Mise à jour d'un widget individuel ───────────────────────────────────

    private static void updateWidget(Context context, AppWidgetManager manager, int widgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_study);

        // ── Lire les données depuis SharedPreferences ────────────────────────
        SharedPreferences prefs = context.getSharedPreferences(
            WidgetPlugin.PREFS_NAME, Context.MODE_PRIVATE);
        String json = prefs.getString(WidgetPlugin.KEY_DATA, null);

        // ── Remplir les lignes ────────────────────────────────────────────────
        int filledRows = 0;

        if (json != null) {
            try {
                JSONObject data     = new JSONObject(json);
                JSONArray  subjects = data.getJSONArray("subjects");
                int        count    = Math.min(subjects.length(), MAX_ROWS);

                for (int i = 0; i < count; i++) {
                    JSONObject subj   = subjects.getJSONObject(i);
                    String     mat    = subj.optString("matiere", "");
                    String     title  = subj.optString("title", "");
                    String     statut = subj.optString("statut", "en-cours");

                    // Badge de statut
                    String badge = statut.equals("aider") ? "🔴 À revoir" : "🟡 En cours";

                    views.setViewVisibility(ROW_IDS[i],    View.VISIBLE);
                    views.setTextViewText(MATIERE_IDS[i],  mat.toUpperCase());
                    views.setTextViewText(TITLE_IDS[i],    title);
                    views.setTextViewText(STATUS_IDS[i],   badge);

                    filledRows++;
                }

                // Mettre à jour le compteur dans le header
                int remaining = subjects.length();
                String countLabel = remaining == 0
                    ? "Tout est validé 🎉"
                    : remaining + " sujet" + (remaining > 1 ? "s" : "") + " à maîtriser";
                views.setTextViewText(R.id.widget_count, countLabel);

            } catch (Exception e) {
                views.setTextViewText(R.id.widget_count, "Ouvrez l'app pour charger");
            }
        } else {
            // Aucune donnée encore : premier lancement
            views.setTextViewText(R.id.widget_count, "Ouvrez l'app pour charger");
        }

        // Cacher les lignes non utilisées
        for (int i = filledRows; i < MAX_ROWS; i++) {
            views.setViewVisibility(ROW_IDS[i], View.GONE);
        }

        // ── PendingIntent : ouvrir l'app au tap sur le widget ────────────────
        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

        int flags = android.os.Build.VERSION.SDK_INT >= 23
            ? PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            : PendingIntent.FLAG_UPDATE_CURRENT;

        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, launchIntent, flags);

        views.setOnClickPendingIntent(R.id.widget_root,       pendingIntent);
        views.setOnClickPendingIntent(R.id.widget_open_btn,   pendingIntent);

        manager.updateAppWidget(widgetId, views);
    }
}
