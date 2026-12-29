from django.db import migrations


def suppress_unverified_photography(apps, schema_editor):
    """
    Audit 06 established 0 verified device photographs: 23 rows are remote
    stock and the 135 local files have unverified provenance. Suppress every
    image row until a file has documented provenance, and stop claiming that
    devices have real imagery.
    """
    DeviceImage = apps.get_model('api', 'DeviceImage')
    Device = apps.get_model('api', 'Device')

    DeviceImage.objects.update(is_verified=False)
    Device.objects.update(has_real_images=False)


class Migration(migrations.Migration):
    dependencies = [
        ('api', '0004_assetlicense_assetsource_assetverification_and_more'),
    ]

    operations = [
        migrations.RunPython(suppress_unverified_photography, migrations.RunPython.noop),
    ]
