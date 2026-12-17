
from django.db import models


class ScanHistory(models.Model):
    url = models.URLField(max_length=500)
    accessibility_score = models.IntegerField(default=0)
    total_violations = models.IntegerField(default=0)
    total_affected_elements = models.IntegerField(default=0)
    total_passes = models.IntegerField(default=0)
    total_incomplete = models.IntegerField(default=0)

    # Stores detailed accessibility issues for PDF reports
    violations = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.url
