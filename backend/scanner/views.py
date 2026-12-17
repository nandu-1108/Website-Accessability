
from rest_framework.decorators import api_view
from rest_framework.response import Response
from playwright.sync_api import sync_playwright
from axe_playwright_python.sync_playwright import Axe
from .models import ScanHistory


@api_view(['GET'])
def test_api(request):
    return Response({
        "message": "Welcome to AccessAble!",
        "status": "Backend Connected Successfully"
    })


@api_view(['POST'])
def scan_website(request):

    url = request.data.get('url')

    if not url:
        return Response({
            "error": "Please provide a website URL"
        }, status=400)

    if not url.startswith(('http://', 'https://')):
        return Response({
            "error": "Please enter a valid URL starting with http:// or https://"
        }, status=400)

    try:
        with sync_playwright() as p:

            browser = p.chromium.launch(headless=True)

            try:
                page = browser.new_page()

                # Navigate to the website
                page.goto(
                    url,
                    wait_until="commit",
                    timeout=30000
                )

                # Allow the page some time to load
                page.wait_for_timeout(3000)

                # Run accessibility testing using axe-playwright-python
                axe = Axe()
                axe_results = axe.run(page)

                results = axe_results.response

            finally:
                browser.close()

        violations = results.get('violations', [])
        passes = results.get('passes', [])
        incomplete = results.get('incomplete', [])

        total_violations = len(violations)

        total_affected_elements = sum(
            len(issue.get('nodes', []))
            for issue in violations
        )

        total_passes = len(passes)
        total_incomplete = len(incomplete)

        # Calculate accessibility score
        total_rules = total_passes + total_violations

        if total_rules > 0:
            accessibility_score = round(
                (total_passes / total_rules) * 100
            )
        else:
            accessibility_score = 0

        # Save scan results in database
        scan = ScanHistory.objects.create(
            url=url,
            accessibility_score=accessibility_score,
            total_violations=total_violations,
            total_affected_elements=total_affected_elements,
            total_passes=total_passes,
            total_incomplete=total_incomplete,
            violations=violations
        )

        return Response({
            "scan_id": scan.id,
            "url": url,
            "accessibility_score": accessibility_score,
            "total_violations": total_violations,
            "total_affected_elements": total_affected_elements,
            "total_passes": total_passes,
            "total_incomplete": total_incomplete,
            "created_at": scan.created_at,
            "violations": violations,
            "passes": passes,
            "incomplete": incomplete
        })

    except Exception as e:
        return Response({
            "error": str(e)
        }, status=500)


@api_view(['GET'])
def scan_history(request):

    history = ScanHistory.objects.all().order_by('-created_at')

    history_data = []

    for scan in history:
        history_data.append({
            "scan_id": scan.id,
            "url": scan.url,
            "accessibility_score": scan.accessibility_score,
            "total_violations": scan.total_violations,
            "total_affected_elements": scan.total_affected_elements,
            "total_passes": scan.total_passes,
            "total_incomplete": scan.total_incomplete,
            "created_at": scan.created_at,
            "violations": scan.violations
        })

    return Response(history_data)
