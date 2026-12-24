/* The parts settle into one chip, and the chip takes its place among five. Rendered frames, drawn on a canvas as the reader
   scrolls. The page is complete without this file: the still pictures and every word are in the HTML. */
(function () {
  'use strict';
  var TRACK = {"w":{"a":[[528.1,468.0,1068.6,260.3,1454.9,508.1,876.9,790.7],[528.0,468.0,1068.6,260.3,1454.9,508.1,876.9,790.7],[527.9,467.9,1068.5,260.2,1454.7,508.1,876.7,790.7],[527.4,467.7,1068.1,260.1,1454.3,508.0,876.2,790.6],[526.6,467.5,1067.3,259.8,1453.5,507.8,875.3,790.3],[525.3,467.0,1066.1,259.4,1452.3,507.5,873.9,790.0],[523.5,466.4,1064.5,258.9,1450.5,507.1,871.9,789.5],[521.1,465.6,1062.3,258.1,1448.2,506.5,869.2,788.9],[518.0,464.6,1059.5,257.1,1445.2,505.8,865.8,788.1],[514.3,463.3,1056.0,256.0,1441.6,505.0,861.7,787.2],[509.8,461.8,1052.0,254.6,1437.3,504.0,856.8,786.0],[504.7,460.1,1047.3,253.0,1432.3,502.8,851.1,784.7],[498.9,458.1,1042.0,251.2,1426.7,501.5,844.7,783.2],[492.4,455.9,1036.1,249.2,1420.4,500.0,837.5,781.5],[485.2,453.5,1029.5,247.0,1413.5,498.4,829.6,779.7],[477.4,450.9,1022.4,244.5,1406.0,496.7,821.1,777.7],[469.1,448.1,1014.8,242.0,1397.9,494.8,811.9,775.6],[460.2,445.1,1006.8,239.2,1389.4,492.8,802.1,773.4],[450.9,442.0,998.3,236.3,1380.3,490.7,791.8,771.0],[441.2,438.8,989.4,233.3,1371.0,488.6,781.1,768.5],[431.1,435.4,980.2,230.3,1361.2,486.3,770.0,766.0],[420.8,431.9,970.8,227.1,1351.3,484.0,758.6,763.4],[410.3,428.4,961.2,223.8,1341.1,481.7,747.0,760.8],[399.7,424.9,951.5,220.6,1330.8,479.4,735.2,758.1],[389.0,421.3,941.8,217.3,1320.5,477.1,723.4,755.4],[378.3,417.8,932.1,214.1,1310.3,474.8,711.7,752.8],[367.8,414.3,922.6,210.8,1300.1,472.5,700.1,750.2],[357.5,410.9,913.2,207.7,1290.1,470.2,688.7,747.6],[347.4,407.6,904.0,204.6,1280.4,468.1,677.6,745.1],[337.7,404.3,895.2,201.7,1271.0,466.0,666.8,742.8],[328.4,401.3,886.7,198.8,1262.0,464.0,656.5,740.5],[319.5,398.3,878.6,196.1,1253.5,462.1,646.8,738.3],[311.1,395.6,871.0,193.6,1245.4,460.3,637.5,736.3],[303.4,393.0,864.0,191.3,1237.9,458.7,629.0,734.4],[296.2,390.7,857.5,189.1,1231.0,457.2,621.1,732.6],[289.7,388.5,851.5,187.1,1224.8,455.8,613.9,731.0],[283.8,386.6,846.2,185.4,1219.1,454.5,607.4,729.6],[278.7,384.9,841.6,183.8,1214.2,453.5,601.7,728.4],[274.2,383.5,837.5,182.5,1209.9,452.5,596.8,727.3],[270.5,382.2,834.1,181.3,1206.3,451.7,592.7,726.4],[267.4,381.2,831.3,180.4,1203.3,451.1,589.3,725.7],[265.0,380.4,829.1,179.7,1201.0,450.6,586.6,725.1],[263.2,379.8,827.5,179.1,1199.2,450.2,584.6,724.6],[261.9,379.4,826.3,178.7,1198.0,449.9,583.2,724.3],[261.1,379.1,825.5,178.5,1197.2,449.8,582.3,724.1],[260.6,379.0,825.2,178.4,1196.7,449.7,581.8,724.0],[260.5,378.9,825.0,178.3,1196.6,449.7,581.6,724.0],[260.4,378.9,825.0,178.3,1196.6,449.6,581.6,724.0]],"b":[[0,0,0,0,[-1528.1,349.3,-731.8,140.7,-574.3,472.7,-1511.1,768.5],[-1465.6,336.8,-694.1,135.0,-530.9,464.1,-1428.6,744.7],[-1398.4,323.6,-652.8,129.3,-484.8,455.7,-1342.3,720.0],[-1327.9,310.2,-608.4,123.9,-436.7,447.5,-1254.6,695.2],[-1255.3,296.8,-561.5,118.9,-387.5,439.9,-1167.3,670.8],[-1181.5,283.7,-512.3,114.7,-337.7,432.9,-1081.7,647.4],[-1107.1,271.2,-461.3,111.3,-288.1,426.7,-998.7,625.1],[-1032.9,259.4,-409.1,108.8,-238.9,421.4,-918.9,604.3],[-959.2,248.6,-356.0,107.5,-190.6,417.0,-842.4,584.9],[-886.5,238.8,-302.5,107.4,-143.4,413.6,-769.5,567.1],[-815.0,230.2,-249.0,108.5,-97.8,411.1,-700.1,550.8],[-745.1,222.9,-196.1,110.9,-53.8,409.6,-634.2,536.1],[-677.1,216.9,-144.2,114.5,-11.7,409.0,-571.8,523.0],[-611.3,212.2,-93.6,119.3,28.3,409.2,-512.7,511.3],[-547.9,208.7,-44.8,125.1,66.2,410.2,-457.1,501.1],[-487.2,206.4,1.9,131.8,101.8,411.8,-404.8,492.2],[-429.5,205.3,46.3,139.3,135.0,414.1,-355.7,484.5],[-374.9,205.1,88.0,147.3,165.9,416.8,-310.0,478.0],[-323.6,205.9,126.9,155.9,194.3,419.9,-267.4,472.5],[-275.8,207.4,163.0,164.6,220.4,423.3,-228.1,468.0],[-231.6,209.5,196.0,173.5,244.1,426.9,-192.0,464.4],[-191.1,212.1,226.0,182.3,265.4,430.5,-159.1,461.5],[-154.3,215.1,253.0,190.8,284.5,434.1,-129.4,459.2],[-121.3,218.2,277.0,198.9,301.3,437.7,-102.8,457.5],[-92.1,221.3,297.9,206.5,315.9,441.0,-79.4,456.2],[-66.8,224.4,315.9,213.5,328.2,444.1,-59.2,455.3],[-45.6,227.2,330.8,219.6,338.4,446.9,-42.3,454.7],[-28.3,229.8,342.7,224.8,346.4,449.3,-28.6,454.3],[-14.6,231.9,352.0,229.1,352.6,451.2,-17.8,454.1],[-4.7,233.4,358.8,232.2,357.2,452.6,-9.9,453.9],[1.3,234.4,362.9,234.1,359.9,453.5,-5.1,453.8],[3.4,234.8,364.3,234.8,360.9,453.8,-3.5,453.8]],[[792.9,-265.4,1239.8,-382.2,1692.4,-193.4,1217.8,-32.3],[740.8,-251.4,1199.8,-371.5,1650.2,-177.5,1160.8,-11.6],[692.9,-237.7,1165.8,-361.5,1613.4,-160.3,1106.9,10.6],[648.7,-224.0,1136.8,-351.9,1580.6,-141.7,1055.4,34.4],[607.8,-210.1,1112.0,-342.2,1550.8,-121.3,1006.0,59.6],[570.1,-195.7,1090.7,-331.8,1522.8,-98.9,958.2,86.1],[535.5,-180.4,1072.3,-320.3,1495.6,-74.4,911.9,113.7],[504.0,-164.2,1056.2,-307.2,1468.6,-47.6,867.1,142.0],[475.7,-146.9,1042.0,-292.0,1441.1,-18.8,823.9,170.9],[450.5,-128.5,1029.2,-274.7,1412.7,11.8,782.5,199.7],[428.6,-109.1,1017.6,-255.0,1383.2,43.9,743.1,228.1],[410.0,-88.9,1006.9,-233.0,1352.7,77.1,705.9,255.8],[394.5,-68.0,996.8,-208.8,1321.2,110.9,671.1,282.3],[382.1,-46.7,987.2,-182.8,1289.0,144.6,638.9,307.4],[372.6,-25.2,977.9,-155.3,1256.5,178.0,609.2,330.9],[365.7,-3.7,969.0,-126.8,1223.9,210.4,582.3,352.6],[361.3,17.4,960.4,-97.7,1191.8,241.5,557.9,372.4],[359.1,38.1,952.1,-68.3,1160.3,271.1,536.2,390.4],[358.8,58.0,944.0,-39.3,1130.0,299.0,517.0,406.6],[360.1,77.1,936.3,-10.8,1100.9,324.9,500.2,421.1],[362.9,95.3,929.1,16.8,1073.4,348.9,485.7,433.9],[366.8,112.5,922.2,43.2,1047.7,370.9,473.3,445.2],[371.6,128.7,915.9,68.2,1023.8,390.9,462.9,455.2],[377.3,143.7,910.2,91.8,1002.0,409.0,454.5,463.9],[383.5,157.7,905.2,113.7,982.2,425.3,447.8,471.5],[390.4,170.5,900.9,133.9,964.6,439.8,442.9,478.0],[397.6,182.2,897.5,152.4,949.3,452.7,439.5,483.7],[405.2,192.7,895.1,169.0,936.4,464.0,437.7,488.5],[413.3,202.1,893.9,183.9,925.9,473.8,437.4,492.7],[422.0,210.4,894.0,196.9,918.2,482.3,438.9,496.2],[431.6,217.5,896.2,208.1,913.7,489.4,442.5,499.1],[442.0,223.5,900.2,217.4,912.2,495.2,448.0,501.5],[450.2,228.3,903.2,224.8,911.0,499.9,452.3,503.4],[456.2,231.8,905.3,230.3,910.1,503.2,455.4,504.8],[459.8,234.0,906.6,233.6,909.4,505.3,457.3,505.7],[461.0,234.8,907.0,234.8,909.2,506.0,457.9,506.0]],[[1239.8,-382.2,1654.0,-490.6,2171.1,-320.5,1744.7,-171.5],[1199.8,-371.5,1624.4,-482.5,2141.2,-308.2,1702.3,-155.0],[1165.8,-361.5,1603.6,-476.1,2120.1,-295.0,1665.2,-137.0],[1136.8,-351.9,1590.1,-470.6,2105.9,-280.7,1631.9,-117.4],[1112.0,-342.2,1582.8,-465.5,2096.8,-264.7,1601.4,-95.8],[1090.7,-331.8,1580.5,-460.0,2091.2,-246.4,1572.4,-72.2],[1072.3,-320.3,1582.2,-453.2,2087.3,-225.4,1544.0,-46.3],[1056.2,-307.2,1586.6,-444.5,2083.5,-201.2,1515.4,-18.2],[1042.0,-292.0,1592.7,-433.2,2078.1,-173.7,1486.0,11.9],[1029.2,-274.7,1599.4,-418.7,2070.1,-142.7,1455.5,43.8],[1017.6,-255.0,1605.7,-400.6,2058.3,-108.5,1423.7,77.0],[1006.9,-233.0,1610.9,-378.8,2042.2,-71.5,1390.6,111.1],[996.8,-208.8,1614.2,-353.2,2021.3,-32.0,1356.4,145.6],[987.2,-182.8,1615.2,-324.1,1995.8,9.1,1321.5,179.9],[977.9,-155.3,1613.4,-292.0,1966.1,51.3,1286.1,213.5],[969.0,-126.8,1608.9,-257.3,1932.5,93.7,1250.9,246.0],[960.4,-97.7,1601.6,-220.8,1895.9,135.6,1216.0,277.1],[952.1,-68.3,1591.7,-183.1,1857.1,176.6,1182.0,306.4],[944.0,-39.3,1579.7,-144.9,1816.7,215.8,1149.0,333.7],[936.3,-10.8,1565.8,-106.8,1775.6,252.8,1117.5,358.7],[929.1,16.8,1550.6,-69.4,1734.6,287.7,1087.7,381.6],[922.2,43.2,1534.4,-33.2,1694.5,320.2,1059.8,402.6],[915.9,68.2,1517.7,1.4,1655.7,350.2,1034.1,421.6],[910.2,91.8,1501.0,34.2,1618.8,377.6,1010.6,438.8],[905.2,113.7,1484.7,64.8,1584.2,402.6,989.4,454.2],[900.9,133.9,1469.1,93.2,1552.2,425.1,970.5,467.8],[897.5,152.4,1454.6,119.2,1523.1,445.2,954.0,479.9],[895.1,169.0,1441.5,142.6,1497.2,463.0,940.1,490.5],[893.9,183.9,1430.3,163.5,1474.9,478.6,928.8,499.7],[894.0,196.9,1421.3,181.9,1456.4,492.1,920.3,507.6],[896.2,208.1,1415.4,197.6,1441.8,496.1,914.8,507.0],[900.2,217.4,1412.3,210.6,1432.4,505.6,913.0,512.6],[903.2,224.8,1409.7,221.0,1424.9,513.1,911.5,517.1],[905.3,230.3,1407.7,228.5,1419.3,518.5,910.3,520.3],[906.6,233.6,1406.4,233.2,1415.8,521.8,909.6,522.3],[907.0,234.8,1405.9,234.8,1414.6,523.0,909.4,523.0]],[[74.4,370.1,851.7,104.4,1405.1,486.7,523.9,906.8],[76.6,370.3,853.2,105.1,1404.8,487.8,524.6,905.7],[82.8,370.7,857.6,107.3,1404.0,491.1,526.5,902.7],[92.7,371.5,864.6,110.9,1402.6,496.3,529.6,897.9],[106.0,372.6,873.9,115.9,1400.4,503.4,533.6,891.8],[122.3,374.0,885.3,122.5,1397.1,512.0,538.1,884.6],[141.0,375.9,898.2,130.6,1392.7,522.1,543.0,876.9],[161.8,378.2,912.3,140.2,1386.9,533.5,548.0,868.8],[184.1,381.1,927.3,151.5,1379.6,545.8,552.9,860.7],[207.7,384.4,942.5,164.3,1370.7,558.9,557.5,852.8],[232.0,388.2,957.7,178.5,1360.1,572.6,561.8,845.2],[256.6,392.6,972.3,194.2,1348.0,586.6,565.5,838.0],[281.3,397.5,986.1,211.0,1334.3,600.8,568.7,831.3],[305.8,402.8,998.8,228.8,1319.2,615.0,571.3,825.2],[329.6,408.6,1010.1,247.4,1302.9,629.0,573.3,819.6],[352.6,414.7,1019.8,266.5,1285.5,642.7,574.7,814.5],[374.6,421.1,1027.9,286.0,1267.3,655.9,575.6,809.9],[395.5,427.8,1034.3,305.5,1248.4,668.6,575.9,805.8],[415.1,434.7,1039.0,325.0,1229.2,680.7,575.8,802.1],[433.3,441.6,1042.2,344.0,1209.7,692.1,575.3,798.7],[450.1,448.5,1043.8,362.6,1190.3,702.7,574.4,795.7],[465.6,455.4,1044.2,380.4,1171.1,712.6,573.3,792.9],[479.6,462.2,1043.4,397.5,1152.4,721.7,571.9,790.4],[492.3,468.7,1041.6,413.6,1134.2,730.0,570.3,788.2],[503.6,475.0,1037.5,428.8,1115.2,737.7,568.7,786.2],[513.7,481.0,1030.9,443.1,1095.2,744.8,567.0,784.3],[522.6,486.6,1024.6,456.0,1076.9,750.9,565.3,782.7],[530.3,491.7,1018.5,467.7,1060.3,756.3,563.7,781.2],[537.0,496.4,1013.0,478.0,1045.7,760.9,562.1,779.9],[542.7,500.6,1008.2,487.1,1033.0,764.8,560.7,778.7],[547.9,514.6,1005.1,505.1,1022.6,768.0,559.4,777.7],[551.5,517.5,1002.0,511.4,1014.3,770.6,558.3,776.9],[554.3,519.8,999.5,516.4,1007.8,772.7,557.4,776.2],[556.3,521.5,997.6,520.0,1003.0,774.1,556.7,775.7],[557.6,522.6,996.4,522.2,1000.0,775.0,556.3,775.4],[558.0,523.0,995.9,523.0,999.0,775.3,556.2,775.3]],[[1358.9,-2.9,1857.2,-181.0,2442.8,53.7,1937.0,304.6],[1334.0,5.0,1838.9,-174.8,2422.6,63.0,1908.3,316.4],[1312.8,14.7,1827.0,-167.3,2406.9,75.7,1880.2,331.3],[1295.0,25.9,1820.5,-158.2,2394.4,91.6,1852.2,348.7],[1279.7,38.8,1818.3,-147.4,2383.7,110.8,1823.7,368.5],[1266.6,53.5,1819.3,-134.5,2373.3,133.1,1794.1,390.2],[1255.0,69.8,1822.3,-119.2,2361.7,158.5,1763.0,413.4],[1244.4,87.8,1826.2,-101.3,2347.8,186.7,1730.1,437.7],[1234.4,107.3,1829.9,-80.7,2330.4,217.5,1695.4,462.7],[1224.6,128.3,1832.4,-57.2,2308.8,250.4,1658.8,488.0],[1214.6,150.5,1832.9,-31.0,2282.4,285.0,1620.6,513.0],[1204.3,173.7,1830.7,-2.4,2251.2,320.7,1581.1,537.5],[1193.5,197.5,1825.4,28.4,2215.4,356.9,1540.7,561.2],[1182.2,221.8,1816.7,60.9,2175.4,393.1,1499.7,583.8],[1170.2,246.1,1804.7,94.6,2131.9,428.7,1458.7,605.1],[1157.7,270.2,1789.4,128.9,2085.5,463.2,1418.0,625.1],[1144.7,293.9,1771.3,163.5,2037.2,496.4,1378.0,643.5],[1131.4,316.8,1750.7,197.7,1987.7,527.9,1339.1,660.4],[1118.0,339.2,1728.2,231.4,1937.7,557.5,1301.4,675.9],[1104.6,360.7,1704.3,264.3,1888.1,585.1,1265.3,689.8],[1091.2,381.1,1679.3,295.7,1839.3,610.5,1231.0,702.4],[1078.1,400.3,1653.8,325.4,1792.0,633.8,1198.6,713.6],[1065.2,418.1,1628.1,353.3,1746.7,655.0,1168.3,723.5],[1052.9,434.5,1602.9,379.2,1703.6,674.1,1140.1,732.3],[1042.7,449.5,1578.4,403.1,1663.2,691.3,1115.7,739.8],[1035.2,463.1,1555.1,424.9,1625.6,706.5,1095.5,746.2],[1028.0,475.4,1533.2,444.6,1591.2,720.0,1077.1,751.9],[1021.3,486.5,1513.1,462.3,1560.2,731.8,1060.4,756.9],[1015.2,496.4,1495.1,477.8,1532.8,742.1,1045.7,761.2],[1009.8,505.0,1479.5,491.4,1509.1,750.9,1033.1,764.9],[1005.6,512.4,1466.8,502.9,1489.6,758.3,1022.6,768.0],[1002.4,518.6,1456.9,512.5,1474.4,764.4,1014.3,770.6],[999.7,523.5,1449.0,520.0,1462.2,769.1,1007.8,772.7],[997.7,527.1,1443.1,525.5,1453.2,772.5,1003.0,774.1],[996.5,529.2,1439.4,528.8,1447.7,774.6,1000.0,775.0],[996.0,530.0,1438.2,530.0,1445.8,775.3,999.0,775.3]]]},"p":{"a":[[36.7,555.3,258.5,469.5,415.3,571.5,180.7,682.6],[36.7,555.2,258.5,469.5,415.3,571.5,180.7,682.5],[36.7,555.1,258.4,469.3,415.2,571.2,180.7,682.3],[36.6,554.6,258.2,468.7,415.1,570.6,180.8,681.9],[36.5,553.8,257.9,467.7,414.8,569.6,180.9,681.0],[36.3,552.5,257.3,466.1,414.5,567.9,181.1,679.6],[36.1,550.6,256.5,463.8,413.9,565.5,181.3,677.6],[35.7,548.2,255.5,460.9,413.3,562.4,181.7,675.0],[35.3,545.2,254.2,457.2,412.4,558.5,182.1,671.8],[34.8,541.6,252.7,452.7,411.3,553.8,182.6,667.9],[34.2,537.3,250.9,447.5,410.1,548.3,183.2,663.4],[33.5,532.6,248.9,441.6,408.7,542.1,183.8,658.3],[32.8,527.2,246.6,435.1,407.1,535.1,184.5,652.5],[32.0,521.4,244.1,427.9,405.4,527.5,185.3,646.2],[31.2,515.1,241.4,420.2,403.5,519.3,186.2,639.4],[30.4,508.4,238.6,412.0,401.5,510.6,187.0,632.2],[29.5,501.5,235.6,403.4,399.4,501.4,187.9,624.6],[28.6,494.3,232.5,394.5,397.2,491.9,188.9,616.7],[27.7,486.9,229.3,385.4,394.9,482.2,189.8,608.6],[26.8,479.5,226.0,376.1,392.6,472.3,190.7,600.4],[25.9,472.0,222.8,366.9,390.2,462.4,191.6,592.1],[25.0,464.6,219.6,357.8,387.9,452.5,192.5,583.9],[24.2,457.4,216.5,348.8,385.6,442.9,193.4,575.8],[23.4,450.4,213.4,340.1,383.3,433.5,194.2,567.9],[22.7,443.7,210.5,331.8,381.1,424.5,194.9,560.4],[22.0,437.3,207.7,323.9,379.0,415.9,195.6,553.2],[21.4,431.4,205.1,316.5,377.0,407.9,196.3,546.4],[20.9,425.9,202.7,309.7,375.2,400.5,196.9,540.2],[20.4,420.9,200.5,303.5,373.5,393.7,197.4,534.5],[19.9,416.5,198.5,298.0,372.0,387.7,197.9,529.4],[19.6,412.6,196.8,293.2,370.7,382.4,198.3,524.9],[19.2,409.3,195.3,289.0,369.6,377.9,198.6,521.1],[19.0,406.5,194.1,285.6,368.6,374.1,198.9,517.9],[18.8,404.3,193.1,282.9,367.9,371.1,199.1,515.3],[18.6,402.7,192.4,280.8,367.3,368.9,199.3,513.4],[18.5,401.5,191.9,279.3,366.9,367.2,199.4,512.0],[18.4,400.7,191.5,278.4,366.6,366.2,199.5,511.2],[18.4,400.3,191.3,277.9,366.5,365.6,199.5,510.7],[18.4,400.1,191.3,277.7,366.4,365.4,199.6,510.5],[18.4,400.1,191.3,277.6,366.4,365.4,199.6,510.5]],"b":[[[181.5,-55.4,293.2,-109.2,435.4,-66.2,328.0,-4.9],[174.7,-46.9,288.2,-103.0,432.8,-58.6,323.9,5.1],[163.8,-39.8,278.9,-99.6,427.2,-53.6,317.0,14.2],[149.3,-32.7,265.7,-97.9,418.7,-50.0,307.9,23.1],[132.1,-24.6,248.7,-96.3,407.4,-46.6,296.8,32.9],[113.0,-14.3,228.5,-93.4,393.3,-42.5,284.3,44.1],[93.0,-1.1,205.7,-88.1,376.6,-36.7,270.8,57.2],[73.3,15.4,181.1,-79.5,357.8,-28.7,257.0,72.4],[54.8,35.0,155.7,-67.2,337.5,-18.1,243.6,89.3],[38.4,57.3,130.6,-51.2,316.5,-5.1,230.8,107.6],[24.6,81.3,106.9,-32.2,295.5,9.9,219.3,126.7],[13.6,106.2,85.1,-10.9,275.1,26.4,209.1,145.9],[5.4,130.9,65.8,11.7,256.0,43.6,200.4,164.6],[-0.3,154.7,49.2,34.5,238.4,60.8,193.0,182.2],[-4.1,176.7,35.2,56.5,222.6,77.5,186.9,198.5],[-6.3,196.5,23.7,77.1,208.6,92.9,181.7,212.9],[-7.5,213.6,14.3,95.4,196.5,106.7,177.4,225.3],[-8.2,227.7,6.7,110.9,186.2,118.3,173.6,235.3],[-9.0,238.3,0.3,122.8,177.4,127.1,170.0,242.6],[-10.1,245.4,-4.8,131.1,170.3,133.0,166.8,247.3],[-10.8,249.8,-7.9,136.3,165.9,136.8,164.7,250.3],[-11.0,251.4,-9.0,138.1,164.3,138.1,164.0,251.4]],[[-392.4,138.6,-146.1,29.7,29.4,109.8,-218.7,243.2],[-379.6,149.5,-133.6,37.2,46.5,118.9,-200.2,256.2],[-369.9,163.9,-126.0,45.7,61.5,129.3,-181.1,272.4],[-360.9,181.8,-121.5,55.8,75.1,141.0,-160.2,291.2],[-350.6,203.1,-118.7,68.0,88.1,154.0,-136.7,311.9],[-337.2,227.3,-116.3,82.7,101.0,168.3,-110.3,333.5],[-319.7,253.7,-113.1,99.9,113.9,183.5,-81.1,355.2],[-297.8,281.1,-108.5,119.3,126.8,199.2,-49.9,376.0],[-272.0,308.6,-102.0,140.4,139.5,214.9,-17.7,395.1],[-243.3,335.1,-93.7,162.5,151.9,230.2,14.6,412.1],[-212.8,359.8,-84.1,184.6,163.5,244.7,46.0,426.6],[-181.9,382.1,-73.4,206.3,174.1,258.1,75.6,438.8],[-151.7,401.8,-62.4,226.7,183.5,270.2,102.7,448.7],[-123.2,418.9,-51.5,245.6,191.5,280.9,127.0,456.4],[-97.2,433.3,-41.2,262.7,197.9,290.3,148.1,462.4],[-74.2,445.2,-32.1,277.7,202.9,298.4,165.9,466.9],[-54.6,454.9,-24.3,290.6,204.6,305.1,178.7,470.0],[-39.0,462.6,-18.4,301.3,204.5,310.7,187.7,472.3],[-27.7,468.4,-14.8,309.8,203.6,315.1,194.0,473.9],[-20.7,472.6,-13.4,316.0,202.2,318.5,197.9,475.1],[-16.4,475.1,-12.5,319.9,201.3,320.5,200.3,475.7],[-14.9,476.0,-12.2,321.3,201.0,321.3,201.1,476.0]],[0,0,[-741.2,377.1,-369.7,192.1,-153.7,319.7,-536.0,558.2],[-720.4,403.1,-361.1,209.4,-132.7,337.0,-495.9,581.0],[-691.9,432.8,-350.9,230.0,-108.7,355.8,-446.3,604.0],[-654.4,464.6,-337.4,253.4,-81.7,375.3,-388.9,625.5],[-608.2,496.6,-319.8,278.8,-52.3,394.4,-326.3,644.4],[-554.8,527.3,-297.9,305.2,-21.1,412.3,-261.1,660.0],[-496.6,555.5,-272.2,331.5,10.8,428.6,-196.0,672.0],[-435.9,580.3,-243.7,356.7,42.4,442.8,-133.0,680.6],[-375.3,601.5,-213.5,380.2,72.9,454.7,-73.6,686.1],[-316.5,618.9,-183.0,401.5,101.4,464.4,-18.8,688.9],[-261.2,632.8,-153.1,420.2,127.6,472.1,30.8,689.4],[-210.5,643.6,-124.9,436.4,150.9,478.0,74.8,688.3],[-165.0,651.7,-99.0,450.1,171.1,482.3,113.1,685.9],[-125.3,657.6,-76.0,461.4,184.4,485.0,141.7,682.4],[-91.6,661.6,-56.4,470.7,195.2,487.0,165.5,678.7],[-64.3,664.3,-40.6,477.9,203.7,488.4,184.7,675.2],[-43.7,666.0,-28.9,483.5,210.0,489.4,199.3,672.2],[-29.8,667.0,-21.4,487.4,214.1,490.1,209.5,669.8],[-21.2,667.6,-16.7,489.8,216.7,490.5,215.7,668.3],[-18.2,667.7,-15.1,490.6,217.5,490.6,217.9,667.7]],[[-58.4,409.1,185.6,242.6,439.1,365.7,207.4,579.0],[-56.4,410.5,185.7,243.4,439.3,365.7,210.0,578.5],[-50.6,414.5,185.7,245.8,439.8,365.8,217.3,577.1],[-41.3,420.5,185.8,249.7,440.5,365.9,228.4,575.0],[-28.9,428.1,186.1,254.8,441.3,365.9,242.4,572.1],[-13.8,436.6,186.5,261.1,442.0,365.8,258.3,568.6],[3.5,445.6,187.2,268.3,442.5,365.6,275.2,564.7],[22.3,454.5,188.1,276.3,442.5,365.2,292.4,560.3],[42.1,463.0,189.2,284.8,442.0,364.6,309.3,555.6],[62.1,470.8,190.5,293.5,440.9,363.9,325.4,550.6],[81.8,477.7,191.7,302.2,439.0,363.1,340.3,545.3],[100.7,483.7,193.0,310.7,436.4,362.3,353.7,540.0],[118.4,488.8,194.1,318.8,433.1,361.5,365.5,534.6],[134.5,492.9,195.0,326.5,429.3,360.8,375.5,529.3],[148.9,496.3,195.8,333.6,425.0,360.2,383.8,524.3],[161.5,498.9,196.3,339.9,420.5,359.8,390.5,519.6],[173.8,501.0,198.2,345.6,416.1,359.6,395.6,515.5],[184.6,502.6,200.3,350.5,411.9,359.4,399.5,511.8],[192.2,503.6,201.2,354.3,408.2,359.4,402.2,508.9],[197.1,504.3,201.1,357.1,405.3,359.4,403.9,506.7],[200.1,504.7,201.1,358.9,403.4,359.5,404.9,505.3],[201.1,504.8,201.0,359.5,402.7,359.5,405.3,504.8]],[[-711.8,1017.6,-234.7,659.6,46.7,900.3,-449.1,1409.4],[-669.5,980.6,-214.3,638.0,65.3,866.4,-402.8,1345.1],[-606.6,943.3,-186.2,619.2,92.7,829.7,-331.1,1267.3],[-532.1,908.0,-153.3,603.5,125.0,793.3,-247.8,1187.2],[-452.8,876.2,-117.9,590.5,159.0,758.9,-162.9,1112.1],[-373.8,848.2,-81.9,580.0,192.7,727.5,-82.3,1045.2],[-298.0,823.8,-46.4,571.3,224.7,699.5,-8.7,987.3],[-227.2,802.6,-12.3,564.1,254.3,674.5,57.1,937.9],[-162.1,784.2,19.8,558.1,281.0,652.4,115.4,895.7],[-103.0,768.1,49.4,553.0,304.8,632.6,166.6,859.5],[-49.9,753.8,76.4,548.5,325.5,615.0,211.3,828.3],[-2.7,741.0,100.6,544.5,343.3,599.3,250.2,801.1],[39.0,729.5,122.0,541.0,358.1,585.3,283.6,777.3],[75.4,719.2,140.6,537.9,370.3,572.9,312.0,756.4],[106.8,710.0,156.6,535.2,380.0,562.0,335.9,738.2],[137.4,702.2,174.0,533.3,387.6,552.7,355.8,722.5],[162.9,695.4,188.3,531.6,393.4,545.0,371.9,709.3],[183.2,689.8,199.4,530.3,397.8,538.9,384.8,698.6],[198.5,685.6,207.6,529.7,401.1,534.6,394.8,690.6],[209.1,683.0,213.1,529.8,403.7,532.0,402.3,685.2],[215.6,681.3,216.5,529.8,405.2,530.3,406.8,681.9],[217.9,680.7,217.6,529.8,405.7,529.8,408.3,680.7]]]}};
  var D = document, W = window, H = D.documentElement, op = D.querySelector('.cxo'), pane = D.querySelector('.cxo-v'), track = D.querySelector('.cxo-k'), pin = D.querySelector('.cxo-p'), row = D.querySelector('.cxo-r'), cv = D.querySelector('.cxo-c');
  if (!op || !cv) return;
  var room = W.matchMedia('(min-width: 720px) and (min-height: 540px), (max-width: 719px) and (min-height: 540px)'), small = W.matchMedia('(max-width: 719px), (max-width: 1100px) and (max-aspect-ratio: 4/5)');
  var SET = { w: { n: 83, k: 47, w: 1440, h: 836, one: [728.5, 465, 937, 574] }, p: { n: 61, k: 39, w: 390, h: 768, one: [192, 399, 348, 242] } }; // n frames, the whole chip at frame k, and there its center, width and height
  // a phone gets fewer frames, and each a quarter smaller. The chips are moved between them all the same
  Object.keys(SET).forEach(function (q) { var c = SET[q]; c.list = []; for (var i = 0; i < c.n; i++) if (q === 'w' || i >= c.k || i % 2 === 0) c.list.push(i); });
  var FAST = 88, SOFT = 0.1; // the most frames a second, and how softly the picture follows, in seconds
  var A = 0.76, HOLD = 0.02, B = 0.64; // the scroll, in screens: settle, rest, draw back. The rest of the track holds the last picture
  var ctx = cv.getContext('2d'), cur = null, off = 0, shown = 0, vel = 0, want = 0, raf = 0, last = '', sets = {}, base = cv.dataset.dir, armed = false;
  var cl = function (v) { return Math.max(0, Math.min(1, v)); }, ease = function (t) { return t * t * t * (t * (6 * t - 15) + 10); }, soft = function (t) { return t * t * (3 - 2 * t); };
  var on = function () { return H.classList.contains('scene') && room.matches; };
  function first() { return [].filter.call(pane.querySelectorAll('.cxo-i'), function (i) { return getComputedStyle(i).display !== 'none'; })[0]; }
  function key() { return (small.matches ? 'p' : 'w') + (H.getAttribute('data-theme') === 'dark' ? 'd' : 'l'); }

  /* frames: all of them in one file (build.js), in the order of the move, so that they arrive as the picture needs them. Only the ones
     round the reader are kept decoded, most of them on the side the picture is moving to */
  function load(k) {
    if (sets[k]) return sets[k]; var c = SET[k[0]], s = sets[k] = { c: c, blob: [], bmp: {}, busy: {}, jobs: 0, big: [], since: 0 }, one1x = (W.devicePixelRatio || 1) < 1.25 ? '-1x' : '';
    ['0', '1', '2'].forEach(function (e) { var m = new Image(); m.src = base + k + e + one1x + '.webp'; (m.decode ? m.decode() : new Promise(function (y) { m.onload = y; })).then(function () { s.big[+e] = m; last = ''; go(); }, function () { }); });
    // the file: how many, how long each is, then one after the other
    fetch(base + k + '.pack', { priority: 'low' }).then(function (r) {
      if (!r.ok) return; var head = new Uint8Array(4 + 4 * c.list.length), got = 0, all = null, len = [], from = 0, i = 0;
      function take(b) {
        if (!all) { var n = Math.min(b.length, head.length - got); head.set(b.subarray(0, n), got); got += n; if (got < head.length) return; var v = new DataView(head.buffer), sum = 0; for (var q = 0; q < c.list.length; q++) { len.push(v.getUint32(4 + 4 * q, true)); sum += len[q]; } all = new Uint8Array(sum); got = 0; b = b.subarray(n); }
        all.set(b, got); got += b.length; while (i < len.length && got >= from + len[i]) { s.blob[c.list[i]] = new Blob([all.subarray(from, from + len[i])], { type: 'image/webp' }); from += len[i++]; } if (cur === s) go();
      }
      if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (a) { take(new Uint8Array(a)); });
      var rd = r.body.getReader(); return rd.read().then(function more(x) { if (x.done) return; take(x.value); return rd.read().then(more); });
    }).catch(function () { });
    return s;
  }
  function keep(s, at, to) { // decode ahead of the picture, forget the rest
    var a = Math.round(at), up = to >= at ? 1 : -1, lo = a - (up > 0 ? 4 : 13), hi = a + (up > 0 ? 13 : 4), d; Object.keys(s.bmp).forEach(function (q) { if (q < lo || q > hi) { s.bmp[q].close(); delete s.bmp[q]; } });
    var get = function (i) { if (s.jobs > 5 || i < 0 || i >= s.c.n || !s.blob[i] || s.bmp[i] || s.busy[i]) return; s.busy[i] = 1; s.jobs++; var end = function (b) { s.busy[i] = 0; s.jobs--; if (b) s.bmp[i] = b; last = ''; go(); }; createImageBitmap(s.blob[i]).then(end, function () { end(null); }); };
    for (d = 0; d <= 13; d++) get(a + up * d); for (d = 1; d <= 4; d++) get(a - up * d);
  }
  // how far the picture can move with what is at hand. It waits there for the next frame, which is on its way, and never leaps over a gap
  function reach(s, f, up) { var L = s.c.list, r = f, i; if (up) { for (i = 0; i < L.length; i++) if (L[i] > f) { if (!pic(s, L[i])) break; r = L[i]; } } else for (i = L.length - 1; i >= 0; i--) if (L[i] < f) { if (!pic(s, L[i])) break; r = L[i]; } return r; }
  function near(s, f) { // the nearest picture at hand, of the same move. While chips come in from the sides, the next one, which has more of them
    var b = -1, m = 1e9, k = s.c.k, ask = function (q) { var d = Math.abs(q - f) + (f > k && q < f - 0.004 ? 1 : 0); if (d < m && (f <= k ? q <= k : q >= k)) { m = d; b = q; } };
    Object.keys(s.bmp).forEach(function (q) { ask(+q); }); [0, k, s.c.n - 1].forEach(function (q, e) { if (s.big[e]) ask(q); }); off = b < 0 ? 99 : Math.abs(b - f); return b;
  }
  // at the three frames where the reader rests there is a full picture too
  function rest(s, i) { return i === 0 ? s.big[0] : i === s.c.k ? s.big[1] : i === s.c.n - 1 ? s.big[2] : null; }
  function pic(s, i) { return s.bmp[i] || rest(s, i); }

  /* between two frames nothing is mixed. Each chip of the nearest frame is moved, turned and scaled to where it stands at this
     moment (TRACK, from build/render/track.py), so a few frames make a smooth move */
  function lerp(P, f) { var i = Math.floor(f), u = f - i, a = P[i], b = P[Math.min(P.length - 1, i + 1)]; if (!a || !b) return a || b || null; return u ? a.map(function (v, q) { return v + (b[q] - v) * u; }) : a; }
  function move(m, S, T, r, c, cut) { // the plane through three corners of S, laid on the same corners of T
    var x1 = S[2] - S[0], y1 = S[3] - S[1], x2 = S[6] - S[0], y2 = S[7] - S[1], d = x1 * y2 - x2 * y1, X1 = T[2] - T[0], Y1 = T[3] - T[1], X2 = T[6] - T[0], Y2 = T[7] - T[1], k = r[2] / c.w;
    var a = (X1 * y2 - X2 * y1) / d, b = (Y1 * y2 - Y2 * y1) / d, g = (X2 * x1 - X1 * x2) / d, h = (Y2 * x1 - Y1 * x2) / d;
    ctx.save(); ctx.setTransform(a * k, b * k, g * k, h * k, r[0] + k * (T[0] - a * S[0] - g * S[1]), r[1] + k * (T[1] - b * S[0] - h * S[1]));
    if (cut) { ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(S[2], S[3]); ctx.lineTo(S[4], S[5]); ctx.lineTo(S[6], S[7]); ctx.closePath(); ctx.clip(); }
    ctx.drawImage(m, 0, 0, c.w, c.h); ctx.restore();
  }

  /* where the picture stands. At first exactly where the still stands, then the whole chip in the middle, at last exactly where the
     row stands. On the way the picture is never narrower than the window, because chips cross its edges. On a phone it only moves up or down */
  function rect(f, c, im) {
    var V = pane.clientWidth, S = pane.clientHeight, w0 = im.offsetWidth, k = c.w > 600 ? Math.max(V / 1411, Math.min(V * 0.8 / c.one[2], S * 0.78 / c.one[3])) : w0 / c.w;
    var R = [[im.offsetLeft, im.offsetTop, w0], [V / 2 - c.one[0] * k, S * (c.w > 600 ? 0.5 : 0.52) - c.one[1] * k, c.w * k], (function (a, b) { return [a.left - b.left, a.top - b.top, a.width]; })(row.getBoundingClientRect(), pane.getBoundingClientRect())];
    if (c.w < 600) R[1][0] = im.offsetLeft;
    var u = (f - c.k) / (c.n - 1 - c.k), t = f <= c.k ? ease(f / c.k) : soft(R[2][2] < V - 2 ? cl((u - 0.72) / 0.28) : u), // where the row is narrower than the window, the picture narrows only when every chip is inside it
      a = f <= c.k ? R[0] : R[1], b = f <= c.k ? R[1] : R[2], r = a.map(function (v, i) { return v + (b[i] - v) * t; });
    return [r[0], r[1], r[2], r[2] * c.h / c.w];
  }
  /* each name travels with its chip, from the moment the chip is near its place */
  var NAMES = ['h100', 'b200', 'rubin', '910c', '950dt'].map(function (k) { return D.querySelector('.cxo-e.e-' + k); });
  function names(f, c, r) { // r: where the picture stands now, in the page's own pixels
    var u = cl((f - c.k) / (c.n - 1 - c.k)), a = cl((u - 0.68) / 0.13), wide = c.w > 600, E = row.offsetWidth / c.w, b = row.getBoundingClientRect(), o = pane.getBoundingClientRect(), P = TRACK[wide ? 'w' : 'p'].b;
    NAMES.forEach(function (n, i) {
      n.style.opacity = a; if (!a || u === 1) { n.style.transform = ''; return; }
      var at = wide && i > 2 ? 6 : 0, now = lerp(P[i], f - c.k), end = P[i][P[i].length - 1]; if (!now) return; // the corner of the chip that the name stands by
      n.style.transform = 'translate(' + (r[0] + now[at] * r[2] / c.w - (b.left - o.left + end[at] * E)).toFixed(1) + 'px,' + (r[1] + now[at + 1] * r[2] / c.w - (b.top - o.top + end[at + 1] * E)).toFixed(1) + 'px)';
    });
  }
  function paint() {
    var s = cur, im = first(); if (!s || !im) return; var c = s.c, f = shown;
    var q = Math.min(W.devicePixelRatio || 1, 2), V = Math.round(pane.clientWidth * q), S = Math.round(pane.clientHeight * q); if (cv.width !== V || cv.height !== S) { cv.width = V; cv.height = S; last = ''; s.warm = 0; }
    if (f < 0.02) {
      pane.classList.remove('go'); names(0, c, [0, 0, 1, 1]);
      // the first drawing of each kind takes a machine longest, so it is made here, out of sight, before the reader scrolls
      if (!s.warm && s.bmp[1] && s.big[0]) { s.warm = 1; last = ''; var T0 = TRACK[c.w > 600 ? 'w' : 'p'], R1 = rect(1, c, im).map(function (v) { return v * q; }); [s.bmp[0], s.bmp[1], s.big[0], s.big[1]].forEach(function (h) { if (h) { move(h, T0.a[0], T0.a[1], R1, c); move(h, T0.b[0][0], T0.b[0][1], R1, c, true); } }); }
      return;
    }
    var id = f.toFixed(3) + V + Object.keys(s.bmp).length; if (id === last) return; last = id;
    var R0 = rect(f, c, im); names(f, c, R0); var r = R0.map(function (v) { return v * q; }), i = near(s, f), m = i < 0 ? null : pic(s, i); if (!m) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, V, S); ctx.imageSmoothingQuality = 'high'; var R = TRACK[c.w > 600 ? 'w' : 'p'];
    var put = function (m, i) {
      if (Math.abs(i - f) < 0.004) ctx.drawImage(m, r[0], r[1], r[2], r[3]);
      else if (f <= c.k) move(m, R.a[i], lerp(R.a, f), r, c);
      else R.b.forEach(function (P) { var A = P[i - c.k], Z = lerp(P, f - c.k); if (A && Z) move(m, A, Z, r, c, true); });
    };
    put(m, i); // the full picture of a rest comes in over the last frame before it and goes out over the first after it, so that the picture never turns sharp or soft at a stroke
    [0, c.k, c.n - 1].forEach(function (q) { var h = rest(s, q), d = Math.abs(q - f); if (!h || h === m || d >= 1) return; ctx.globalAlpha = 1 - d; put(h, q); ctx.globalAlpha = 1; });
    pane.classList.add('go');
  }
  function go() { if (!raf) raf = requestAnimationFrame(step); }
  var before = 0, pace = 16;
  function step(now) {
    raf = 0; if (!on()) { pane.classList.remove('go'); op.classList.remove('moved', 'left', 'row', 'gone'); return; }
    var k = key(); if (!cur || cur !== sets[k]) { if (!armed) return; cur = load(k); last = ''; }
    // on a short phone the picture first rises into place. The parts begin to move with the first touch all the same
    var S = pane.clientHeight, pad = parseFloat(getComputedStyle(track).paddingTop), c = cur.c, y = W.scrollY / S, a = A + pad / S, b = y - a - HOLD;
    want = y <= a ? c.k * y / a : b <= 0 ? c.k : c.k + (c.n - 1 - c.k) * cl(b / B);
    var fine = W.__cxo.fine, box = pin.getBoundingClientRect(), gone = box.top < parseFloat(getComputedStyle(pin).top) - 1, out = box.bottom < 0, away = out || cur.out || !cur.begun && y > 0.3; cur.begun = true; cur.out = out; // a reader who comes back by a jump finds it where it belongs
    // the picture follows the scroll at its own pace: it speeds up and slows down softly (a damped spring), never plays more than FAST frames a second
    // however hard the flick, and waits for a frame that is not there yet. Off the screen, or on a page opened further down, it is simply where it belongs
    var up = want >= shown, lim = reach(cur, shown, up), aim = up ? Math.min(want, lim) : Math.max(want, lim), real = Math.min(200, now - (before || now - 16)), dt = Math.min(real, Math.max(24, 1.4 * pace)) / 1000; pace += (real - pace) * 0.2; // after a stall it goes on from where it was, and a slow machine still plays it in time
    if (fine || away) { shown = want; vel = 0; }
    else {
      var most = FAST * (gone || !up ? 1.8 : 1), o = 2 / SOFT, x = o * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), far = Math.max(-most * SOFT, Math.min(most * SOFT, shown - aim)), t = (vel + o * far) * dt, was = shown, to = shown - far; vel = (vel - o * t) * e; shown = to + (far + t) * e;
      if ((aim - was > 0) === (shown > aim) || Math.abs(aim - shown) < 0.01 && Math.abs(vel) < 0.5) { shown = aim; vel = 0; }
      // on a very slow line, a reader who has come to a rest gets its full picture
      if (shown === want) cur.since = 0; else if (aim !== shown || !cur.since) cur.since = now; else if (now - cur.since > 1200) { var stop = want >= c.n - 1 ? c.n - 1 : want >= c.k ? c.k : -1; if (stop >= 0 && rest(cur, stop) && (up ? stop > shown : stop < shown)) shown = stop; }
    }
    before = shown === want ? 0 : now;
    keep(cur, shown, want); paint(); op.classList.toggle('moved', shown > c.k * 0.55); op.classList.toggle('left', shown > c.k + 2); op.classList.toggle('row', off < 4 && shown > c.n - 2.4); op.classList.toggle('gone', gone); if (Math.abs(shown - want) > 1e-6 && (shown !== aim || cur.since)) go();
  }
  W.__cxo = { fine: false, state: function () { var f = shown; return { shown: shown, want: want, have: cur ? cur.blob.filter(Boolean).length : 0, all: cur ? cur.c.list.length : 0, raf: raf, ready: !!cur && Object.keys(cur.bmp).some(function (q) { return Math.abs(q - f) <= 1; }) }; }, S: function () { return pane.clientHeight; }, at: [A, HOLD, B] }; // for the page's own pictures and film
  function arm() { if (armed) return; armed = true; go(); }
  W.addEventListener('scroll', function () { arm(); go(); }, { passive: true }); W.addEventListener('resize', function () { last = ''; go(); });
  new MutationObserver(function (m) { last = ''; pane.classList.remove('go'); go(); }).observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  // the frames are asked for as soon as the first picture and the words are there, so that they are at hand at the first scroll
  var soon = function () { W.requestIdleCallback ? requestIdleCallback(arm, { timeout: 600 }) : setTimeout(arm, 200); }, img = first();
  if (img && !img.complete) { img.addEventListener('load', soon, { once: true }); W.addEventListener('load', soon, { once: true }); } else soon();
  if (W.scrollY > 4) arm();

  /* all sections: the list opens where it was asked for */
  var btn = D.querySelector('.cxo .cx-all'), l = D.querySelector('.cxo-l'); if (!btn || !l) return;
  function menu(o, back) { l.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) { l.classList.remove('up'); if (l.getBoundingClientRect().bottom > W.innerHeight - 2) l.classList.add('up'); } else if (back) btn.focus(); }
  btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); menu(l.hidden); });
  D.addEventListener('click', function (e) { if (!l.hidden && (!l.contains(e.target) || e.target.closest('a'))) menu(false); }); D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !l.hidden) menu(false, true); });
})();

/* Figure 5, two Ascends turned together: 28 rendered views of each chip, two degrees apart. The labels stand still, and their
   lines follow the parts. Without this file each chip is a still picture with its labels. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement, tw = D.querySelector('.as'); if (!tw) return;
    var N = 28, Y0 = -58, STEP = 2, REST = 13, base = tw.dataset.dir, at = REST, goal = REST, view = REST, raf = 0, drag = null, sets = {}, asked = false, turned = false;
  var cells = [].map.call(tw.querySelectorAll('.tw-c'), function (c) { return { k: c.dataset.c, box: c.querySelector('.tw-d'), cv: c.querySelector('canvas'), im: c.querySelectorAll('img'), sv: c.querySelector('.as-g'), up: c.querySelector('.l1'), dn: c.querySelector('.l2') }; });
  /* the camera of the pictures (build/render/asc.py): 640 by 440, 5.1 px to a millimeter, 30 degrees up, 1400 mm away, aimed 9 mm above the table */
  var EL = Math.PI / 6, DIST = 1400, TH = 640 / 5.1 / 2 / DIST;
  function proj(i, x, y, z) {
    var az = (Y0 + STEP * i) * Math.PI / 180, sa = Math.sin(az), ca = Math.cos(az), se = Math.sin(EL), ce = Math.cos(EL), B = [sa * ce, se, ca * ce], R = [ca, 0, -sa], U = [-sa * se, ce, -ca * se], p = [x, y - 9, z], dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, d = DIST - dot(p, B);
    return [320 + dot(p, R) / d / TH * 320, 220 - dot(p, U) / d / TH * 320];
  }
  // which part each line ends on, in millimeters from the middle of the chip: x, height, z
  var ENDS = { a: { up: [[11.6, 27, -15.7], [27, 24.5, 1]], dn: [[10, 3.6, 30]] }, b: { up: [[15.8, 18.9, 4]], dn: [[6.7, 18.9, 23.5], [24, 3.6, 30]] } };
  var TIGHT = { a: { up: [[23.7, 27, -15.7], [30, 24.5, 2]], dn: [[0, 3.6, 30]] }, b: { up: [[15.8, 18.9, 4]], dn: [[-6.7, 18.9, 23.5], [-20, 3.6, 30]] } };
  var f1 = function (v) { return Math.round(v * 10) / 10; };
  function place(c) { var w = c.box.clientWidth, h = c.box.clientHeight, k = w < 400 ? w / 640 * 1.1 : w / 640; return { w: w, h: h, k: k, x: (w - 640 * k) / 2, y: (h - 440 * k) * (w < 400 ? 0.86 : 0.62) }; } // the picture inside its panel: the same numbers as in ascends.css
  function lines(c) {
    var g = place(c), E = (g.w < 400 ? TIGHT : ENDS)[c.k], halo = '', line = '', dots = '', b = c.box.getBoundingClientRect(), side = function (list, lab, up) {
      var t = lab.querySelector('b'), r = D.createRange(); r.selectNodeContents(t); r = r.getBoundingClientRect(); var q = D.createRange(); q.selectNodeContents(lab); q = q.getBoundingClientRect(); var words = up ? q.right - b.left + 5 : q.left - b.left - 5, L = lab.getBoundingClientRect(), y = f1(r.top - b.top + r.height / 2), edge = up ? r.right - b.left + 4 : r.left - b.left - 4, from = up ? edge + 8 : edge - 8;
      var P = list.map(function (p) { var q = proj(view, p[0], p[1], p[2]); return [f1(g.x + q[0] * g.k), f1(g.y + q[1] * g.k)]; });
      P.forEach(function (p) { if (up ? p[0] >= edge : p[0] <= edge) from = up ? Math.min(from, p[0]) : Math.max(from, p[0]); });
      P.forEach(function (p) { // a part that stands under or over its label gets a line straight from it
        var d = (up ? p[0] < words : p[0] > words) ? 'M' + p[0] + ' ' + f1(up ? L.bottom - b.top + 4 : L.top - b.top - 4) + 'V' + p[1] : 'M' + f1(from) + ' ' + y + 'H' + p[0] + 'V' + p[1];
        halo += '<path class="as-h" d="' + d + '"/>'; line += '<path class="as-l" d="' + d + '"/>'; dots += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>';
      });
    };
    side(E.up, c.up, true); side(E.dn, c.dn, false); c.sv.setAttribute('viewBox', '0 0 ' + g.w + ' ' + g.h); c.sv.innerHTML = halo + line + dots;
  }
  var th = function () { return H.getAttribute('data-theme') === 'dark' ? 'd' : 'l'; };
  // a phone, or a browser that saves data, gets every second view and a smaller picture
  var lean = W.matchMedia('(max-width: 719px)').matches || !!(navigator.connection && navigator.connection.saveData);
  function set(k) { // the views of one chip, those near the rest first
    var id = k + th(); if (sets[id]) return sets[id]; var s = sets[id] = [], order = []; for (var i = lean ? 1 : 0; i < N; i += lean ? 2 : 1) order.push(i); order.sort(function (a, b) { return Math.abs(a - REST) - Math.abs(b - REST); });
    cells.forEach(function (c) { if (c.k === k) [].forEach.call(c.im, function (m) { if (m.complete && m.naturalWidth && getComputedStyle(m).display !== 'none') s[REST] = m; }); }); // the still is the first of them
    var n = 0, next = function () { if (n >= order.length) return; var i = order[n++], m = new Image(); m.onload = function () { s[i] = m; if (turned) go(); next(); }; m.onerror = next; m.src = base + id + (lean ? '/s/' : '/') + (i < 10 ? '0' : '') + i + '.webp'; }; next(); next(); next(); return s;
  }
  function paint() {
    cells.forEach(function (c) {
      var i = Math.round(at), s = turned ? set(c.k) : [], m = s[i]; for (var d = 1; d < N && turned && !m; d++) { m = s[i - d] || s[i + d]; if (m) i = s[i - d] ? i - d : i + d; }
      view = turned && m ? i : REST; lines(c); if (!m) return; // the lines go with the view that is shown
      var q = Math.min(2, W.devicePixelRatio || 1), w = Math.round(c.cv.clientWidth * q), h = Math.round(c.cv.clientHeight * q); if (c.cv.width !== w || c.cv.height !== h) { c.cv.width = w; c.cv.height = h; }
      var x = c.cv.getContext('2d'); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, w, h); c.box.classList.add('go');
    });
  }
  function go() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; var d = goal - at; at = Math.abs(d) < 0.05 ? goal : at + d * 0.35; paint(); if (at !== goal) go(); }); }
  var lim = function (v) { return Math.max(0, Math.min(N - 1, v)); };
  function ask() { if (asked) return; asked = true; cells.forEach(function (c) { set(c.k); }); }
  tw.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('a')) return; ask(); drag = { x: e.clientX, at: goal, go: false, id: e.pointerId }; });
  tw.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (!drag.go && Math.abs(dx) > 5) { drag.go = turned = true; tw.classList.add('drag'); try { tw.setPointerCapture(drag.id); } catch (x) { } } if (drag.go) { goal = lim(drag.at - dx * 0.075); go(); } });
  var up = function () { if (!drag) return; drag = null; tw.classList.remove('drag'); goal = Math.round(goal); go(); }; tw.addEventListener('pointerup', up); tw.addEventListener('pointercancel', up);
  tw.addEventListener('keydown', function (e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); ask(); turned = true; goal = lim(Math.round(goal) + (e.key === 'ArrowLeft' ? 1 : -1)); go(); });
  W.addEventListener('resize', paint); new MutationObserver(function () { if (asked) cells.forEach(function (c) { set(c.k); }); if (turned) cells.forEach(function (c) { c.box.classList.remove('go'); }); paint(); }).observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  // the views load when a mouse comes to the figure, or at the first touch
  if (!lean) tw.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') ask(); }); tw.addEventListener('focus', ask);
  paint(); if (D.fonts) D.fonts.ready.then(paint);
  W.__as = { to: function (i) { ask(); turned = true; goal = at = lim(i); paint(); }, have: function () { return cells.map(function (c) { return (sets[c.k + th()] || []).filter(Boolean).length; }); }, all: lean ? 14 : 28 }; // for the page's own pictures
})();

/* the rows wait only if they are still below the screen, so nothing on the first screen ever changes */
(function () {
  var m = document.querySelector('.mt'); if (!m || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search) || m.getBoundingClientRect().top < innerHeight) return;
  m.classList.add('wait'); var o = new IntersectionObserver(function (e) { if (!e.some(function (x) { return x.isIntersecting; })) return; o.disconnect(); m.classList.add('go'); requestAnimationFrame(function () { m.classList.remove('wait'); }); }, { threshold: 0.3 }); o.observe(m);
})();

/* The China page, version 2: what follows the reader and what opens. The page is complete without this file. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement, X = W.CXDATA, calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); }, cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }, phone = function () { return W.innerWidth < 720; };

  /* ---------- the site's own menu ---------- */
  var tabs = $('.masthead .tabs'); if (tabs) { var cur = $('[aria-current="page"]', tabs), end = function () { tabs.setAttribute('data-end', tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 2 ? '1' : '0'); }; if (cur && tabs.scrollWidth > tabs.clientWidth + 2) tabs.scrollLeft = cur.offsetLeft - tabs.clientWidth / 2; end(); tabs.addEventListener('scroll', end, { passive: true }); }

  /* ---------- sources and meanings open where they are clicked ---------- */
  var tip = $('#tip'), from = null;
  function shut(back) { if (!from) return; from.setAttribute('aria-expanded', 'false'); if (back && from.focus) from.focus(); from = null; tip.hidden = true; }
  function place() { var r = from.getBoundingClientRect(), h = tip.offsetHeight, y = r.bottom + 8; if (y + h > W.innerHeight - 10) y = Math.max(8, r.top - h - 8); tip.style.top = y + 'px'; return r; }
  function show(a, html, label) {
    if (from === a) return shut(); shut(); from = a; a.setAttribute('aria-expanded', 'true'); tip.setAttribute('aria-label', label); tip.innerHTML = html; tip.hidden = false;
    var r = place(), w = tip.offsetWidth, vw = H.clientWidth; tip.style.left = cl(r.left - 18, 12, Math.max(12, vw - w - 12)) + 'px'; var l = $('a', tip); if (l) l.focus({ preventScroll: true });
  }
  function srcHtml(i) {
    var s = X.src[i], d = X.docs[s[0]], u = s[1] || d[3], meta = [d[2], s[2], d[5] ? 'in Chinese' : ''].filter(Boolean).join(', ');
    return '<b>' + esc(d[1]) + '</b><p>' + esc(d[0]) + '<br>' + esc(meta) + (s[3] ? '<br>' + esc(s[3]) : '') + '</p>' + (u.length > 1 ? u.map(function (q, k) { return '<a href="' + esc(q) + '" target="_blank" rel="noopener">' + esc(d[4] ? d[4][k] : 'Open') + '</a>'; }).join(' ') : '<a href="' + esc(u[0]) + '" target="_blank" rel="noopener">Open the source</a>');
  }
  var MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], nf = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ','); };
  var CUR = { EUR: 'euros', USD: 'dollars', JPY: 'yen', TWD: 'Taiwan dollars', KRW: 'won' };
  function barHtml(i) { var b = X.bars[i], p = b[1].split('-'); return '<b>' + esc(b[0]) + ', year to ' + MO[p[1] - 1] + ' ' + p[0] + '</b><p>' + b[2] + ' percent' + (b[3] != null && b[4] ? ', ' + nf(b[3]) + ' of ' + nf(b[4]) + ' ' + b[5].split(' ')[1] + ' ' + (CUR[b[5].slice(0, 3)] || b[5].slice(0, 3)) : '') + '<br>' + esc(b[6]) + '</p>' + (b[8] ? '<p>' + esc(b[8]) + '</p>' : '') + '<a href="' + esc(b[7]) + '" target="_blank" rel="noopener">Open the filing</a>'; }
  function glHtml(k) { var g = X.gl[k]; return '<b>' + esc(g[0].charAt(0).toUpperCase() + g[0].slice(1)) + '</b><p>' + esc(g[1]) + '</p><a href="' + esc(g[2]) + '">In the glossary</a>'; }
  D.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; var a = e.target.closest ? e.target.closest('a[data-s], a[data-g], a[data-b]') : null;
    if (a) { e.preventDefault(); return a.dataset.s != null ? show(a, srcHtml(+a.dataset.s), 'Source') : a.dataset.g ? show(a, glHtml(a.dataset.g), 'Meaning') : show(a, barHtml(+a.dataset.b), 'Filing'); }
    var c = e.target.closest ? e.target.closest('.copy') : null; if (c) copy(c);
    if (from && !tip.contains(e.target)) shut();
  });
  // figure 5 stands still in a theme until every view of both chips is there: with some missing, the lines would turn and the picture would not
  ['pointerdown', 'keydown'].forEach(function (n) { D.addEventListener(n, function (e) { var f = e.target.closest && e.target.closest('.as'); if (f && (f.getAttribute('data-turns') || '').indexOf(document.documentElement.getAttribute('data-theme') === 'dark' ? 'd' : 'l') < 0) e.stopPropagation(); }, true); });
  // a tap on the sign turns both chips, there and back. The turning itself is ascends.js, which listens to the arrow keys
  (function () { var b = $('.tw-h'), f = $('.as'), way = 0; if (!b) return; ['pointerdown', 'keydown'].forEach(function (n) { b.addEventListener(n, function (e) { if (n === 'pointerdown' || e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }); }); b.addEventListener('click', function () { var k = ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'][way], n = 10; way = (way + 1) % 4; while (n--) f.dispatchEvent(new KeyboardEvent('keydown', { key: k })); }); })();
  function copy(b) { // the figure's sentence, its source, and where it stands
    var f = b.closest('figure'), t = X.copy[+b.dataset.copy] + '\nChip Supply Chain, ' + location.origin + location.pathname + '#' + f.id, done = function () { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('done'); }, 2600); };
    var old = function () { var x = D.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(x); x.select(); try { D.execCommand('copy'); done(); } catch (e) { } x.remove(); b.focus(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, old); else old();
  }

  /* ---------- one bar: where the reader is, and the list ---------- */
  var op = $('.cxo'), bar = $('.bar'), bb = $('.bar-b'), bl = $('.bar-l'), bh = $('.bar-h'), secs = $$('.s'), links = $$('.bar-l a');
  function menu(o) { bl.hidden = !o; bb.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  bb.addEventListener('click', function (e) { e.stopPropagation(); menu(bl.hidden); });
  D.addEventListener('click', function (e) { if (!bl.hidden && (!bar.contains(e.target) || e.target.closest('.bar-l a'))) menu(false); });
  D.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; shut(true); if (!bl.hidden) { menu(false); bb.focus(); } });
  function where() {
    var c = secs[0]; secs.forEach(function (s) { if (s.getBoundingClientRect().top < W.innerHeight * 0.4) c = s; }); if (bh.textContent !== c.dataset.name) bh.textContent = c.dataset.name;
    links.forEach(function (a) { if (a.getAttribute('href') === '#' + c.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (from) { var r = from.getBoundingClientRect(); if (r.bottom < 0 || r.top > W.innerHeight) shut(); else place(); }
  }
  // on a phone the site's menu steps aside on the way down. It is back on the way up, and after every jump
  var lastY = W.scrollY, hold = 0;
  function mast() {
    var y = W.scrollY, past = y > op.offsetTop + op.offsetHeight - W.innerHeight * 0.6; if (!phone()) { H.classList.remove('away', 'shown'); return; }
    if (!past || Date.now() < hold || y < lastY - 6) { H.classList.remove('away'); H.classList.add('shown'); } else if (y > lastY + 6) { H.classList.add('away'); H.classList.remove('shown'); }
    if (Math.abs(y - lastY) > 6) lastY = y;
  }
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.dataset.s == null) hold = Date.now() + 1400; }, true); W.addEventListener('popstate', function () { hold = Date.now() + 1400; });
  var tick = 0, on = function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; mast(); where(); }); };
  W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); mast(); where();

  // an address inside a closed detail opens it, and an opened detail has the page's address. A detail lands with its link on top, a firm where site.css puts it, any other
  // place inside a detail in the middle of the screen, and stays there while the page settles, until the reader moves. One of the 24 firms (#ex-asml) is also marked for a moment, and takes the focus if a link on
  // this page led there. A firm that is not among them opens the 24
  var moved = 0, flash = 0; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { W.addEventListener(n, function () { moved++; }, { passive: true, capture: true }); });
  function open(id, here) {
    var t = id && (D.getElementById(id) || (/^ex-/.test(id) && D.getElementById('all-24-firms'))); if (!t) return; for (var q = t; q; q = q.parentElement) if (q.tagName === 'DETAILS') q.open = true; if (!t.closest('details')) return;
    var m = moved, go = function () { if (m === moved) t.scrollIntoView({ block: t.matches('details, .sh') ? 'start' : 'center', behavior: 'instant' }); };
    go(); setTimeout(go, 0); if (!here) { if (D.readyState !== 'complete') W.addEventListener('load', function () { setTimeout(go, 60); }, { once: true }); if (D.fonts && D.fonts.ready) D.fonts.ready.then(go); }
    if (!t.classList.contains('sh')) return; if (here) t.focus({ preventScroll: true }); if (calm) return;
    var mark = function () { $$('.sh.mark').forEach(function (e) { e.classList.remove('mark'); }); clearTimeout(flash); setTimeout(function () { t.classList.add('mark'); flash = setTimeout(function () { t.classList.remove('mark'); }, 2000); }, 250); }; if (D.readyState === 'complete') mark(); else W.addEventListener('load', mark, { once: true });
  }
  W.addEventListener('hashchange', function () { open(location.hash.slice(1), true); }); if (location.hash) open(location.hash.slice(1));
  $$('details[id]').forEach(function (d) { $('summary', d).addEventListener('click', function () { setTimeout(function () { try { history.replaceState(history.state, '', d.open ? '#' + d.id : location.pathname + location.search); } catch (e) { } }, 0); }); });

  // the words under each chip can be read and marked. Only the picture turns
  $$('.tw-w, .tw .fig-n, .tw .under').forEach(function (e) { ['pointerdown'].forEach(function (k) { e.addEventListener(k, function (q) { q.stopPropagation(); }); }); });

  /* ---------- 6. both chips write the same text, once, as the reader arrives ---------- */
  (function () { var w = $('.wr'); if (!w || calm || !W.IntersectionObserver || w.getBoundingClientRect().top < W.innerHeight) return; w.classList.add('wait'); var o = new IntersectionObserver(function (es) { if (!es.some(function (q) { return q.isIntersecting; }) || W.CXhold) return; o.disconnect(); w.classList.remove('wait'); w.classList.add('go'); }, { threshold: phone() ? 0.35 : 0.6 }); o.observe(w); })();

  /* ---------- 1. the gap: the handle stays under the hand, and the red length springs from one US model to the next ---------- */
  (function () {
    var f = $('.gap'); if (!f) return; var S = X.gap, w = $('.gap-w', f), h = $('.gap-h', f), i = $('.gap-i', f), num = $('.gap-m', f), say = $('.gap-s', f), far = $('.gap-f', f), line = $('.gap-b', f), v = $('.gap-v', f), c = $('.gap-c', f), v1 = $('.gap-w1', f), d0 = $('.gap-d0', f), d1 = $('.gap-d1', f), names = $$('.gap-y span', f), pw = 0, K = ['x', 'e', 'y', 'h'], nm = $('.gap-n.cn', f), nx = 0, nw = 0, size = function () { var b = $('.gap-p', f).clientWidth; nx = nm.offsetLeft / b * 1000; nw = nm.offsetWidth / b * 1000; pw = b; names.forEach(function (q) { q.classList.remove('offp'); q._w = q.offsetWidth; q._x = q.classList.contains('first') ? q.offsetLeft + q._w / 2 : parseFloat(q.style.left) / 100 * b; }); wide(); if (at) dates(); }; W.addEventListener('resize', size); if (D.fonts && D.fonts.ready) D.fonts.ready.then(size);
    var now = +i.value, at = { x: S[now].x, e: S[now].e, y: S[now].y, h: S[now].x }, vel = { x: 0, e: 0, y: 0, h: 0 }, to = { x: at.x, e: at.e, y: at.y, h: at.h }, raf = 0, drag = false, last = 0;
    // the two dates of the pair stand under the ends of the bar, side by side where the bar is short, and the scale makes room for them
    function wide() { d0._w = d0.offsetWidth; d1._w = d1.offsetWidth; }
    function dates() {
      var a = at.x / 1000 * pw, b = at.e / 1000 * pw, p = (d0._w + d1._w) / 2 + 12, s = Math.max(0, p - (b - a)) / 2, m = pw < 700 ? 10 : 0; a -= s; b += s;
      var l = m + d0._w / 2 - a, r = b - (pw - m - d1._w / 2); if (l > 0) { a += l; b = Math.max(b, a + p); } if (r > 0) { b -= r; a = Math.min(a, b - p); }
      d0.style.left = a + 'px'; d1.style.left = b + 'px'; names.forEach(function (q) { var h = q._w / 2 + 9; q.classList.toggle('off', Math.abs(q._x - a) < h + d0._w / 2 || Math.abs(q._x - b) < h + d1._w / 2); });
    }
    size();
    function draw() { v1.setAttribute('d', 'M' + at.e + ' ' + at.y + 'V1000'); dates(); line.setAttribute('d', 'M' + at.x + ' ' + at.y + 'H' + at.e); v.setAttribute('d', 'M' + at.x + ' ' + at.y + 'V1000'); c.setAttribute('x', at.x); c.setAttribute('width', Math.max(0, at.e - at.x)); c.setAttribute('y', at.y); c.setAttribute('height', 1000 - at.y); h.style.left = at.h / 10 + '%'; nm.classList.toggle('off', at.x > nx - 8 && at.x < nx + nw + 8); }
    function step(t) { // a spring, a little under its critical damping. The handle under a finger has none
      raf = 0; var dt = Math.min(0.032, (t - (last || t - 16)) / 1000), rest = true; last = t;
      K.forEach(function (k) { if (k === 'h' && drag) { at.h = to.h; vel.h = 0; return; } var n = 3, s = dt / n; while (n--) { vel[k] += (420 * (to[k] - at[k]) - 36 * vel[k]) * s; at[k] += vel[k] * s; } if (Math.abs(to[k] - at[k]) > 0.15 || Math.abs(vel[k]) > 2) rest = false; else { at[k] = to[k]; vel[k] = 0; } });
      draw(); if (!rest) go(); else last = 0;
    }
    function go() { if (calm) { K.forEach(function (k) { at[k] = to[k]; }); draw(); return; } if (!raf) raf = requestAnimationFrame(step); }
    function digit(m, up) {
      var o = num.lastElementChild; if (+o.textContent === m) return; $$('.out', num).forEach(function (q) { q.remove(); }); if (calm || !o.animate) { o.textContent = m; return; }
      var n = D.createElement('span'); n.textContent = m; o.className = 'out'; num.appendChild(n);
      n.animate([{ transform: 'translateY(' + (up ? 70 : -70) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.22,1,.36,1)' }); o.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(' + (up ? -70 : 70) + '%)', opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { o.remove(); };
    }
    function pick(k) {
      if (k !== now) { digit(S[k].m, S[k].m > S[now].m); now = k; say.textContent = S[k].say; d0.textContent = S[k].a; d1.textContent = S[k].b; wide(); far.hidden = !!S[k].z; i.value = k; i.setAttribute('aria-valuetext', 'About ' + S[k].m + ' months' + (S[k].z ? '. ' : ' so far. ') + S[k].say + ' ' + S[k].a + ' to ' + S[k].b + '.'); if (drag && navigator.vibrate) navigator.vibrate(6); }
      to.x = S[k].x; to.e = S[k].e; to.y = S[k].y; if (!drag) to.h = S[k].x; go();
    }
    function near(x) { var k = 0, d = 1e9; S.forEach(function (s, j) { var q = Math.abs(s.x - x); if (q < d) { d = q; k = j; } }); return k; }
    var X0 = S[0].x, X1 = S[S.length - 1].x, off = 0, start = null;
    function pos(e) { var b = $('.gap-p', f).getBoundingClientRect(); return (e.clientX - b.left) / b.width * 1000; }
    function begin(e, x) { drag = true; w.classList.add('on-drag'); try { w.setPointerCapture(e.pointerId); } catch (q) { } to.h = cl(x + off, X0, X1); pick(near(to.h)); }
    w.addEventListener('pointerdown', function (e) { if (e.button) return; var x = pos(e), g = h.getBoundingClientRect(), held = Math.abs(e.clientX - (g.left + g.width / 2)) < 34; off = held ? at.h - x : 0; start = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') begin(e, x); });
    w.addEventListener('pointermove', function (e) { if (!start) return; if (!drag) { var dx = Math.abs(e.clientX - start.x); if (dx > 5 && dx > Math.abs(e.clientY - start.y)) begin(e, pos(e)); return; } to.h = cl(pos(e) + off, X0, X1); pick(near(to.h)); });
    var up = function (e) { if (!start) return; var tapped = !drag && e.type === 'pointerup'; start = null; drag = false; w.classList.remove('on-drag'); pick(tapped ? near(pos(e)) : now); }; w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
    i.addEventListener('input', function () { pick(+i.value); });
    f._set = pick;
  })();
})();

/* China on paper: every folded part opens and every picture is fetched just before the browser prints, and the parts fold again after */
(function (W) {
  'use strict';
  var D = document, was = [];
  W.addEventListener('beforeprint', function () {
    [].forEach.call(D.querySelectorAll('.cx img[loading="lazy"]'), function (i) { i.loading = 'eager'; });
    [].forEach.call(D.querySelectorAll('.cx details:not([open])'), function (d) { was.push(d); d.open = true; });
    [].forEach.call(D.querySelectorAll('.wait'), function (e) { e.classList.remove('wait'); });
  });
  W.addEventListener('afterprint', function () { was.forEach(function (d) { d.open = false; }); was = []; });
})(window);
