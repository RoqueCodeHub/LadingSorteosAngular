<?php
echo "vendor existe: " . (file_exists(__DIR__ . '/../Api-Laravel/vendor/autoload.php') ? 'SI' : 'NO');
echo "<br>";
echo "bootstrap existe: " . (file_exists(__DIR__ . '/../Api-Laravel/bootstrap/app.php') ? 'SI' : 'NO');
echo "<br>";
echo "env existe: " . (file_exists(__DIR__ . '/../Api-Laravel/.env') ? 'SI' : 'NO');