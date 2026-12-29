from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0008_staffloginthrottle'),
    ]

    operations = [
        migrations.CreateModel(
            name='PlatformEvent',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('kind', models.CharField(
                    choices=[
                        ('search', 'Device Search'),
                        ('guide_view', 'Repair Guide View'),
                        ('ai_chat', 'AI Chat Request'),
                    ],
                    db_index=True,
                    max_length=32,
                )),
                ('key', models.CharField(blank=True, db_index=True, default='', max_length=128)),
                ('label', models.CharField(blank=True, default='', max_length=256)),
                ('metadata', models.JSONField(blank=True, default=dict)),
                ('created_at', models.DateTimeField(auto_now_add=True, db_index=True)),
            ],
            options={
                'ordering': ['-created_at'],
            },
        ),
    ]
